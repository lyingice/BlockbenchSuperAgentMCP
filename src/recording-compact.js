export const CHECKPOINT_INTERVAL = 24;

// A checkpoint stores JSON edits over its base, independently of native undo data.
const isObject = value => value !== null && typeof value === 'object';
const owns = (object, key) => Object.hasOwn(object, key);
const set = (object, key, value) => Object.defineProperty(object, key, {
    value, writable: true, enumerable: true, configurable: true,
});
const sameItem = (a, b) => a === b || (typeof a?.uuid === 'string' && a.uuid === b?.uuid);

export function modelEdits(before, after) {
    const edits = [];
    const path = [];
    function visit(a, b) {
        if (a === b) return a;
        const start = edits.length;
        if (Array.isArray(a) && Array.isArray(b)) {
            const next = b.slice();
            function compare(i, j) {
                path.push(i);
                next[j] = visit(a[i], b[j]);
                path.pop();
            }
            if (a.length === b.length) {
                for (let i = 0; i < a.length; i++) compare(i, i);
            } else {
                let prefix = 0;
                let suffix = 0;
                const shortest = Math.min(a.length, b.length);
                while (prefix < shortest && sameItem(a[prefix], b[prefix])) {
                    compare(prefix, prefix);
                    prefix++;
                }
                while (prefix + suffix < shortest && sameItem(a.at(-1 - suffix), b.at(-1 - suffix))) {
                    suffix++;
                    compare(a.length - suffix, b.length - suffix);
                }
                edits.push({ op: 'splice', path: path.slice(), start: prefix, remove: a.length - prefix - suffix,
                    items: next.slice(prefix, b.length - suffix) });
            }
            return edits.length === start ? a : next;
        }
        if (isObject(a) && isObject(b) && !Array.isArray(a) && !Array.isArray(b)) {
            for (const key of Object.keys(a)) {
                if (!owns(b, key)) edits.push({ op: 'remove', path: [...path, key] });
            }
            for (const key of Object.keys(b)) {
                path.push(key);
                b[key] = visit(owns(a, key) ? a[key] : undefined, b[key]);
                path.pop();
            }
            return edits.length === start ? a : b;
        }
        edits.push({ op: 'set', path: path.slice(), value: b });
        return b;
    }
    return { model: visit(before, after), edits };
}

export function applyModelEdits(model, edits) {
    const invalid = () => new Error('录制增量包含无效的模型路径或操作。');
    if (!Array.isArray(edits) || !isObject(model)) throw invalid();
    if (!edits.length) return model;
    const copies = new WeakSet();
    function copy(target) {
        if (copies.has(target)) return target;
        const result = Array.isArray(target) ? target.slice() : { ...target };
        copies.add(result);
        return result;
    }
    const result = copy(model);
    for (const { op, path, value, start, remove, items } of edits) {
        if (!Array.isArray(path) || !path.length) throw invalid();
        const limit = op === 'splice' ? path.length : path.length - 1;
        let target = result;
        for (let i = 0; i < limit; i++) {
            const part = path[i];
            if (!owns(target, part) || !isObject(target[part])) throw invalid();
            const child = copy(target[part]);
            set(target, part, child);
            target = child;
        }
        if (op === 'splice') {
            if (!Array.isArray(target) || !Number.isSafeInteger(start) || start < 0 || start > target.length ||
                !Number.isSafeInteger(remove) || remove < 0 || start + remove > target.length || !Array.isArray(items)) throw invalid();
            target.splice(start, remove, ...items);
            continue;
        }
        const key = path.at(-1);
        if (Array.isArray(target) && (!Number.isSafeInteger(key) || key < 0 || key >= target.length)) throw invalid();
        if (op === 'set' && value !== undefined) set(target, key, value);
        else if (op === 'remove' && !Array.isArray(target) && owns(target, key)) delete target[key];
        else throw invalid();
    }
    return result;
}

// A stable state checksum for accidental divergence. It ignores JSON object key order and
// reuses hashes for structurally shared records and unchanged embedded bitmap strings.
export function modelChecksums() {
    const objects = new WeakMap();
    let bitmapHashes = new Map();
    function text(value) {
        const cached = value.length > 2048 && bitmapHashes.get(value);
        if (cached) return cached;
        let left = 2166136261;
        let right = 5381;
        for (let i = 0; i < value.length; i++) {
            const code = value.charCodeAt(i);
            left = Math.imul(left ^ code, 16777619);
            right = Math.imul(right, 33) ^ code;
        }
        const pair = [left, right];
        if (value.length > 2048) {
            if (bitmapHashes.size >= 16) bitmapHashes = new Map();
            bitmapHashes.set(value, pair);
        }
        return pair;
    }
    function hash(value) {
        if (!isObject(value)) return text(typeof value === 'string' ? `s${value}` : String(value));
        const cached = objects.get(value);
        if (cached) return cached;
        const list = Array.isArray(value);
        let left = list ? 5 : 17;
        let right = list ? 11 : 31;
        function add([a, b]) {
            left = Math.imul(left ^ a, 16777619);
            right = Math.imul(right, 33) ^ b;
        }
        if (list) for (const item of value) add(hash(item));
        else for (const key of Object.keys(value).sort()) {
            add(text(key));
            add(hash(value[key]));
        }
        const pair = [left, right];
        objects.set(value, pair);
        return pair;
    }
    return model => hash(model).map(bit => (bit >>> 0).toString(16).padStart(8, '0')).join('');
}

export function readCheckpoint(read, file) {
    const deltas = [];
    while (/^checkpoints\/[1-9]\d*\.json$/.test(file)) {
        const { base, edits } = JSON.parse(read(file));
        const next = /^checkpoints\/(\d+)\.(?:bbmodel|json)$/.exec(base);
        const index = Number(file.match(/\d+/)[0]);
        if (deltas.length >= CHECKPOINT_INTERVAL || (base !== 'initial.bbmodel' && (!next || Number(next[1]) >= index))) {
            throw new Error('录制增量的检查点链无效。');
        }
        deltas.push(edits);
        file = base;
    }
    if (!/^(?:(?:initial|final)\.bbmodel|checkpoints\/\d+\.bbmodel)$/.test(file)) throw new Error('录制检查点路径无效。');
    let model = JSON.parse(read(file));
    for (const edits of deltas.reverse()) model = applyModelEdits(model, edits);
    return model;
}
