(() => {
  var __defProp = Object.defineProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name2 in all)
      __defProp(target, name2, { get: all[name2], enumerable: true });
  };

  // node_modules/zod/v3/external.js
  var external_exports = {};
  __export(external_exports, {
    BRAND: () => BRAND,
    DIRTY: () => DIRTY,
    EMPTY_PATH: () => EMPTY_PATH,
    INVALID: () => INVALID,
    NEVER: () => NEVER,
    OK: () => OK,
    ParseStatus: () => ParseStatus,
    Schema: () => ZodType,
    ZodAny: () => ZodAny,
    ZodArray: () => ZodArray,
    ZodBigInt: () => ZodBigInt,
    ZodBoolean: () => ZodBoolean,
    ZodBranded: () => ZodBranded,
    ZodCatch: () => ZodCatch,
    ZodDate: () => ZodDate,
    ZodDefault: () => ZodDefault,
    ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
    ZodEffects: () => ZodEffects,
    ZodEnum: () => ZodEnum,
    ZodError: () => ZodError,
    ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
    ZodFunction: () => ZodFunction,
    ZodIntersection: () => ZodIntersection,
    ZodIssueCode: () => ZodIssueCode,
    ZodLazy: () => ZodLazy,
    ZodLiteral: () => ZodLiteral,
    ZodMap: () => ZodMap,
    ZodNaN: () => ZodNaN,
    ZodNativeEnum: () => ZodNativeEnum,
    ZodNever: () => ZodNever,
    ZodNull: () => ZodNull,
    ZodNullable: () => ZodNullable,
    ZodNumber: () => ZodNumber,
    ZodObject: () => ZodObject,
    ZodOptional: () => ZodOptional,
    ZodParsedType: () => ZodParsedType,
    ZodPipeline: () => ZodPipeline,
    ZodPromise: () => ZodPromise,
    ZodReadonly: () => ZodReadonly,
    ZodRecord: () => ZodRecord,
    ZodSchema: () => ZodType,
    ZodSet: () => ZodSet,
    ZodString: () => ZodString,
    ZodSymbol: () => ZodSymbol,
    ZodTransformer: () => ZodEffects,
    ZodTuple: () => ZodTuple,
    ZodType: () => ZodType,
    ZodUndefined: () => ZodUndefined,
    ZodUnion: () => ZodUnion,
    ZodUnknown: () => ZodUnknown,
    ZodVoid: () => ZodVoid,
    addIssueToContext: () => addIssueToContext,
    any: () => anyType,
    array: () => arrayType,
    bigint: () => bigIntType,
    boolean: () => booleanType,
    coerce: () => coerce,
    custom: () => custom,
    date: () => dateType,
    datetimeRegex: () => datetimeRegex,
    defaultErrorMap: () => en_default,
    discriminatedUnion: () => discriminatedUnionType,
    effect: () => effectsType,
    enum: () => enumType,
    function: () => functionType,
    getErrorMap: () => getErrorMap,
    getParsedType: () => getParsedType,
    instanceof: () => instanceOfType,
    intersection: () => intersectionType,
    isAborted: () => isAborted,
    isAsync: () => isAsync,
    isDirty: () => isDirty,
    isValid: () => isValid,
    late: () => late,
    lazy: () => lazyType,
    literal: () => literalType,
    makeIssue: () => makeIssue,
    map: () => mapType,
    nan: () => nanType,
    nativeEnum: () => nativeEnumType,
    never: () => neverType,
    null: () => nullType,
    nullable: () => nullableType,
    number: () => numberType,
    object: () => objectType,
    objectUtil: () => objectUtil,
    oboolean: () => oboolean,
    onumber: () => onumber,
    optional: () => optionalType,
    ostring: () => ostring,
    pipeline: () => pipelineType,
    preprocess: () => preprocessType,
    promise: () => promiseType,
    quotelessJson: () => quotelessJson,
    record: () => recordType,
    set: () => setType,
    setErrorMap: () => setErrorMap,
    strictObject: () => strictObjectType,
    string: () => stringType,
    symbol: () => symbolType,
    transformer: () => effectsType,
    tuple: () => tupleType,
    undefined: () => undefinedType,
    union: () => unionType,
    unknown: () => unknownType,
    util: () => util,
    void: () => voidType
  });

  // node_modules/zod/v3/helpers/util.js
  var util;
  (function(util2) {
    util2.assertEqual = (_) => {
    };
    function assertIs(_arg) {
    }
    util2.assertIs = assertIs;
    function assertNever(_x) {
      throw new Error();
    }
    util2.assertNever = assertNever;
    util2.arrayToEnum = (items) => {
      const obj = {};
      for (const item of items) {
        obj[item] = item;
      }
      return obj;
    };
    util2.getValidEnumValues = (obj) => {
      const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
      const filtered = {};
      for (const k of validKeys) {
        filtered[k] = obj[k];
      }
      return util2.objectValues(filtered);
    };
    util2.objectValues = (obj) => {
      return util2.objectKeys(obj).map(function(e) {
        return obj[e];
      });
    };
    util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
      const keys = [];
      for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
          keys.push(key);
        }
      }
      return keys;
    };
    util2.find = (arr, checker) => {
      for (const item of arr) {
        if (checker(item))
          return item;
      }
      return void 0;
    };
    util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
    function joinValues(array3, separator = " | ") {
      return array3.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
    }
    util2.joinValues = joinValues;
    util2.jsonStringifyReplacer = (_, value) => {
      if (typeof value === "bigint") {
        return value.toString();
      }
      return value;
    };
  })(util || (util = {}));
  var objectUtil;
  (function(objectUtil2) {
    objectUtil2.mergeShapes = (first, second) => {
      return {
        ...first,
        ...second
        // second overwrites first
      };
    };
  })(objectUtil || (objectUtil = {}));
  var ZodParsedType = util.arrayToEnum([
    "string",
    "nan",
    "number",
    "integer",
    "float",
    "boolean",
    "date",
    "bigint",
    "symbol",
    "function",
    "undefined",
    "null",
    "array",
    "object",
    "unknown",
    "promise",
    "void",
    "never",
    "map",
    "set"
  ]);
  var getParsedType = (data) => {
    const t = typeof data;
    switch (t) {
      case "undefined":
        return ZodParsedType.undefined;
      case "string":
        return ZodParsedType.string;
      case "number":
        return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
      case "boolean":
        return ZodParsedType.boolean;
      case "function":
        return ZodParsedType.function;
      case "bigint":
        return ZodParsedType.bigint;
      case "symbol":
        return ZodParsedType.symbol;
      case "object":
        if (Array.isArray(data)) {
          return ZodParsedType.array;
        }
        if (data === null) {
          return ZodParsedType.null;
        }
        if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
          return ZodParsedType.promise;
        }
        if (typeof Map !== "undefined" && data instanceof Map) {
          return ZodParsedType.map;
        }
        if (typeof Set !== "undefined" && data instanceof Set) {
          return ZodParsedType.set;
        }
        if (typeof Date !== "undefined" && data instanceof Date) {
          return ZodParsedType.date;
        }
        return ZodParsedType.object;
      default:
        return ZodParsedType.unknown;
    }
  };

  // node_modules/zod/v3/ZodError.js
  var ZodIssueCode = util.arrayToEnum([
    "invalid_type",
    "invalid_literal",
    "custom",
    "invalid_union",
    "invalid_union_discriminator",
    "invalid_enum_value",
    "unrecognized_keys",
    "invalid_arguments",
    "invalid_return_type",
    "invalid_date",
    "invalid_string",
    "too_small",
    "too_big",
    "invalid_intersection_types",
    "not_multiple_of",
    "not_finite"
  ]);
  var quotelessJson = (obj) => {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(/"([^"]+)":/g, "$1:");
  };
  var ZodError = class _ZodError extends Error {
    get errors() {
      return this.issues;
    }
    constructor(issues) {
      super();
      this.issues = [];
      this.addIssue = (sub) => {
        this.issues = [...this.issues, sub];
      };
      this.addIssues = (subs = []) => {
        this.issues = [...this.issues, ...subs];
      };
      const actualProto = new.target.prototype;
      if (Object.setPrototypeOf) {
        Object.setPrototypeOf(this, actualProto);
      } else {
        this.__proto__ = actualProto;
      }
      this.name = "ZodError";
      this.issues = issues;
    }
    format(_mapper) {
      const mapper = _mapper || function(issue) {
        return issue.message;
      };
      const fieldErrors = { _errors: [] };
      const processError = (error) => {
        for (const issue of error.issues) {
          if (issue.code === "invalid_union") {
            issue.unionErrors.map(processError);
          } else if (issue.code === "invalid_return_type") {
            processError(issue.returnTypeError);
          } else if (issue.code === "invalid_arguments") {
            processError(issue.argumentsError);
          } else if (issue.path.length === 0) {
            fieldErrors._errors.push(mapper(issue));
          } else {
            let curr = fieldErrors;
            let i = 0;
            while (i < issue.path.length) {
              const el = issue.path[i];
              const terminal = i === issue.path.length - 1;
              if (!terminal) {
                curr[el] = curr[el] || { _errors: [] };
              } else {
                curr[el] = curr[el] || { _errors: [] };
                curr[el]._errors.push(mapper(issue));
              }
              curr = curr[el];
              i++;
            }
          }
        }
      };
      processError(this);
      return fieldErrors;
    }
    static assert(value) {
      if (!(value instanceof _ZodError)) {
        throw new Error(`Not a ZodError: ${value}`);
      }
    }
    toString() {
      return this.message;
    }
    get message() {
      return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
    }
    get isEmpty() {
      return this.issues.length === 0;
    }
    flatten(mapper = (issue) => issue.message) {
      const fieldErrors = {};
      const formErrors = [];
      for (const sub of this.issues) {
        if (sub.path.length > 0) {
          const firstEl = sub.path[0];
          fieldErrors[firstEl] = fieldErrors[firstEl] || [];
          fieldErrors[firstEl].push(mapper(sub));
        } else {
          formErrors.push(mapper(sub));
        }
      }
      return { formErrors, fieldErrors };
    }
    get formErrors() {
      return this.flatten();
    }
  };
  ZodError.create = (issues) => {
    const error = new ZodError(issues);
    return error;
  };

  // node_modules/zod/v3/locales/en.js
  var errorMap = (issue, _ctx) => {
    let message;
    switch (issue.code) {
      case ZodIssueCode.invalid_type:
        if (issue.received === ZodParsedType.undefined) {
          message = "Required";
        } else {
          message = `Expected ${issue.expected}, received ${issue.received}`;
        }
        break;
      case ZodIssueCode.invalid_literal:
        message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
        break;
      case ZodIssueCode.unrecognized_keys:
        message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
        break;
      case ZodIssueCode.invalid_union:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_union_discriminator:
        message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
        break;
      case ZodIssueCode.invalid_enum_value:
        message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
        break;
      case ZodIssueCode.invalid_arguments:
        message = `Invalid function arguments`;
        break;
      case ZodIssueCode.invalid_return_type:
        message = `Invalid function return type`;
        break;
      case ZodIssueCode.invalid_date:
        message = `Invalid date`;
        break;
      case ZodIssueCode.invalid_string:
        if (typeof issue.validation === "object") {
          if ("includes" in issue.validation) {
            message = `Invalid input: must include "${issue.validation.includes}"`;
            if (typeof issue.validation.position === "number") {
              message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
            }
          } else if ("startsWith" in issue.validation) {
            message = `Invalid input: must start with "${issue.validation.startsWith}"`;
          } else if ("endsWith" in issue.validation) {
            message = `Invalid input: must end with "${issue.validation.endsWith}"`;
          } else {
            util.assertNever(issue.validation);
          }
        } else if (issue.validation !== "regex") {
          message = `Invalid ${issue.validation}`;
        } else {
          message = "Invalid";
        }
        break;
      case ZodIssueCode.too_small:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "bigint")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.too_big:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "bigint")
          message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.custom:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_intersection_types:
        message = `Intersection results could not be merged`;
        break;
      case ZodIssueCode.not_multiple_of:
        message = `Number must be a multiple of ${issue.multipleOf}`;
        break;
      case ZodIssueCode.not_finite:
        message = "Number must be finite";
        break;
      default:
        message = _ctx.defaultError;
        util.assertNever(issue);
    }
    return { message };
  };
  var en_default = errorMap;

  // node_modules/zod/v3/errors.js
  var overrideErrorMap = en_default;
  function setErrorMap(map) {
    overrideErrorMap = map;
  }
  function getErrorMap() {
    return overrideErrorMap;
  }

  // node_modules/zod/v3/helpers/parseUtil.js
  var makeIssue = (params) => {
    const { data, path, errorMaps, issueData } = params;
    const fullPath = [...path, ...issueData.path || []];
    const fullIssue = {
      ...issueData,
      path: fullPath
    };
    if (issueData.message !== void 0) {
      return {
        ...issueData,
        path: fullPath,
        message: issueData.message
      };
    }
    let errorMessage = "";
    const maps = errorMaps.filter((m) => !!m).slice().reverse();
    for (const map of maps) {
      errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
    }
    return {
      ...issueData,
      path: fullPath,
      message: errorMessage
    };
  };
  var EMPTY_PATH = [];
  function addIssueToContext(ctx, issueData) {
    const overrideMap = getErrorMap();
    const issue = makeIssue({
      issueData,
      data: ctx.data,
      path: ctx.path,
      errorMaps: [
        ctx.common.contextualErrorMap,
        // contextual error map is first priority
        ctx.schemaErrorMap,
        // then schema-bound map if available
        overrideMap,
        // then global override map
        overrideMap === en_default ? void 0 : en_default
        // then global default map
      ].filter((x) => !!x)
    });
    ctx.common.issues.push(issue);
  }
  var ParseStatus = class _ParseStatus {
    constructor() {
      this.value = "valid";
    }
    dirty() {
      if (this.value === "valid")
        this.value = "dirty";
    }
    abort() {
      if (this.value !== "aborted")
        this.value = "aborted";
    }
    static mergeArray(status, results) {
      const arrayValue = [];
      for (const s of results) {
        if (s.status === "aborted")
          return INVALID;
        if (s.status === "dirty")
          status.dirty();
        arrayValue.push(s.value);
      }
      return { status: status.value, value: arrayValue };
    }
    static async mergeObjectAsync(status, pairs) {
      const syncPairs = [];
      for (const pair of pairs) {
        const key = await pair.key;
        const value = await pair.value;
        syncPairs.push({
          key,
          value
        });
      }
      return _ParseStatus.mergeObjectSync(status, syncPairs);
    }
    static mergeObjectSync(status, pairs) {
      const finalObject = {};
      for (const pair of pairs) {
        const { key, value } = pair;
        if (key.status === "aborted")
          return INVALID;
        if (value.status === "aborted")
          return INVALID;
        if (key.status === "dirty")
          status.dirty();
        if (value.status === "dirty")
          status.dirty();
        if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
          finalObject[key.value] = value.value;
        }
      }
      return { status: status.value, value: finalObject };
    }
  };
  var INVALID = Object.freeze({
    status: "aborted"
  });
  var DIRTY = (value) => ({ status: "dirty", value });
  var OK = (value) => ({ status: "valid", value });
  var isAborted = (x) => x.status === "aborted";
  var isDirty = (x) => x.status === "dirty";
  var isValid = (x) => x.status === "valid";
  var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

  // node_modules/zod/v3/helpers/errorUtil.js
  var errorUtil;
  (function(errorUtil2) {
    errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
    errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
  })(errorUtil || (errorUtil = {}));

  // node_modules/zod/v3/types.js
  var ParseInputLazyPath = class {
    constructor(parent, value, path, key) {
      this._cachedPath = [];
      this.parent = parent;
      this.data = value;
      this._path = path;
      this._key = key;
    }
    get path() {
      if (!this._cachedPath.length) {
        if (Array.isArray(this._key)) {
          this._cachedPath.push(...this._path, ...this._key);
        } else {
          this._cachedPath.push(...this._path, this._key);
        }
      }
      return this._cachedPath;
    }
  };
  var handleResult = (ctx, result) => {
    if (isValid(result)) {
      return { success: true, data: result.value };
    } else {
      if (!ctx.common.issues.length) {
        throw new Error("Validation failed but no issues detected.");
      }
      return {
        success: false,
        get error() {
          if (this._error)
            return this._error;
          const error = new ZodError(ctx.common.issues);
          this._error = error;
          return this._error;
        }
      };
    }
  };
  function processCreateParams(params) {
    if (!params)
      return {};
    const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
    if (errorMap2 && (invalid_type_error || required_error)) {
      throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
    }
    if (errorMap2)
      return { errorMap: errorMap2, description };
    const customMap = (iss, ctx) => {
      const { message } = params;
      if (iss.code === "invalid_enum_value") {
        return { message: message ?? ctx.defaultError };
      }
      if (typeof ctx.data === "undefined") {
        return { message: message ?? required_error ?? ctx.defaultError };
      }
      if (iss.code !== "invalid_type")
        return { message: ctx.defaultError };
      return { message: message ?? invalid_type_error ?? ctx.defaultError };
    };
    return { errorMap: customMap, description };
  }
  var ZodType = class {
    get description() {
      return this._def.description;
    }
    _getType(input) {
      return getParsedType(input.data);
    }
    _getOrReturnCtx(input, ctx) {
      return ctx || {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      };
    }
    _processInputParams(input) {
      return {
        status: new ParseStatus(),
        ctx: {
          common: input.parent.common,
          data: input.data,
          parsedType: getParsedType(input.data),
          schemaErrorMap: this._def.errorMap,
          path: input.path,
          parent: input.parent
        }
      };
    }
    _parseSync(input) {
      const result = this._parse(input);
      if (isAsync(result)) {
        throw new Error("Synchronous parse encountered promise.");
      }
      return result;
    }
    _parseAsync(input) {
      const result = this._parse(input);
      return Promise.resolve(result);
    }
    parse(data, params) {
      const result = this.safeParse(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    safeParse(data, params) {
      const ctx = {
        common: {
          issues: [],
          async: params?.async ?? false,
          contextualErrorMap: params?.errorMap
        },
        path: params?.path || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const result = this._parseSync({ data, path: ctx.path, parent: ctx });
      return handleResult(ctx, result);
    }
    "~validate"(data) {
      const ctx = {
        common: {
          issues: [],
          async: !!this["~standard"].async
        },
        path: [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      if (!this["~standard"].async) {
        try {
          const result = this._parseSync({ data, path: [], parent: ctx });
          return isValid(result) ? {
            value: result.value
          } : {
            issues: ctx.common.issues
          };
        } catch (err) {
          if (err?.message?.toLowerCase()?.includes("encountered")) {
            this["~standard"].async = true;
          }
          ctx.common = {
            issues: [],
            async: true
          };
        }
      }
      return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
        value: result.value
      } : {
        issues: ctx.common.issues
      });
    }
    async parseAsync(data, params) {
      const result = await this.safeParseAsync(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    async safeParseAsync(data, params) {
      const ctx = {
        common: {
          issues: [],
          contextualErrorMap: params?.errorMap,
          async: true
        },
        path: params?.path || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
      const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
      return handleResult(ctx, result);
    }
    refine(check, message) {
      const getIssueProperties = (val) => {
        if (typeof message === "string" || typeof message === "undefined") {
          return { message };
        } else if (typeof message === "function") {
          return message(val);
        } else {
          return message;
        }
      };
      return this._refinement((val, ctx) => {
        const result = check(val);
        const setError = () => ctx.addIssue({
          code: ZodIssueCode.custom,
          ...getIssueProperties(val)
        });
        if (typeof Promise !== "undefined" && result instanceof Promise) {
          return result.then((data) => {
            if (!data) {
              setError();
              return false;
            } else {
              return true;
            }
          });
        }
        if (!result) {
          setError();
          return false;
        } else {
          return true;
        }
      });
    }
    refinement(check, refinementData) {
      return this._refinement((val, ctx) => {
        if (!check(val)) {
          ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
          return false;
        } else {
          return true;
        }
      });
    }
    _refinement(refinement) {
      return new ZodEffects({
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "refinement", refinement }
      });
    }
    superRefine(refinement) {
      return this._refinement(refinement);
    }
    constructor(def) {
      this.spa = this.safeParseAsync;
      this._def = def;
      this.parse = this.parse.bind(this);
      this.safeParse = this.safeParse.bind(this);
      this.parseAsync = this.parseAsync.bind(this);
      this.safeParseAsync = this.safeParseAsync.bind(this);
      this.spa = this.spa.bind(this);
      this.refine = this.refine.bind(this);
      this.refinement = this.refinement.bind(this);
      this.superRefine = this.superRefine.bind(this);
      this.optional = this.optional.bind(this);
      this.nullable = this.nullable.bind(this);
      this.nullish = this.nullish.bind(this);
      this.array = this.array.bind(this);
      this.promise = this.promise.bind(this);
      this.or = this.or.bind(this);
      this.and = this.and.bind(this);
      this.transform = this.transform.bind(this);
      this.brand = this.brand.bind(this);
      this.default = this.default.bind(this);
      this.catch = this.catch.bind(this);
      this.describe = this.describe.bind(this);
      this.pipe = this.pipe.bind(this);
      this.readonly = this.readonly.bind(this);
      this.isNullable = this.isNullable.bind(this);
      this.isOptional = this.isOptional.bind(this);
      this["~standard"] = {
        version: 1,
        vendor: "zod",
        validate: (data) => this["~validate"](data)
      };
    }
    optional() {
      return ZodOptional.create(this, this._def);
    }
    nullable() {
      return ZodNullable.create(this, this._def);
    }
    nullish() {
      return this.nullable().optional();
    }
    array() {
      return ZodArray.create(this);
    }
    promise() {
      return ZodPromise.create(this, this._def);
    }
    or(option) {
      return ZodUnion.create([this, option], this._def);
    }
    and(incoming) {
      return ZodIntersection.create(this, incoming, this._def);
    }
    transform(transform) {
      return new ZodEffects({
        ...processCreateParams(this._def),
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "transform", transform }
      });
    }
    default(def) {
      const defaultValueFunc = typeof def === "function" ? def : () => def;
      return new ZodDefault({
        ...processCreateParams(this._def),
        innerType: this,
        defaultValue: defaultValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodDefault
      });
    }
    brand() {
      return new ZodBranded({
        typeName: ZodFirstPartyTypeKind.ZodBranded,
        type: this,
        ...processCreateParams(this._def)
      });
    }
    catch(def) {
      const catchValueFunc = typeof def === "function" ? def : () => def;
      return new ZodCatch({
        ...processCreateParams(this._def),
        innerType: this,
        catchValue: catchValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodCatch
      });
    }
    describe(description) {
      const This = this.constructor;
      return new This({
        ...this._def,
        description
      });
    }
    pipe(target) {
      return ZodPipeline.create(this, target);
    }
    readonly() {
      return ZodReadonly.create(this);
    }
    isOptional() {
      return this.safeParse(void 0).success;
    }
    isNullable() {
      return this.safeParse(null).success;
    }
  };
  var cuidRegex = /^c[^\s-]{8,}$/i;
  var cuid2Regex = /^[0-9a-z]+$/;
  var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
  var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
  var nanoidRegex = /^[a-z0-9_-]{21}$/i;
  var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
  var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
  var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
  var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
  var emojiRegex;
  var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
  var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
  var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
  var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
  var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
  var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
  var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
  var dateRegex = new RegExp(`^${dateRegexSource}$`);
  function timeRegexSource(args) {
    let secondsRegexSource = `[0-5]\\d`;
    if (args.precision) {
      secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
    } else if (args.precision == null) {
      secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
    }
    const secondsQuantifier = args.precision ? "+" : "?";
    return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
  }
  function timeRegex(args) {
    return new RegExp(`^${timeRegexSource(args)}$`);
  }
  function datetimeRegex(args) {
    let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
    const opts = [];
    opts.push(args.local ? `Z?` : `Z`);
    if (args.offset)
      opts.push(`([+-]\\d{2}:?\\d{2})`);
    regex = `${regex}(${opts.join("|")})`;
    return new RegExp(`^${regex}$`);
  }
  function isValidIP(ip, version) {
    if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
      return true;
    }
    if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
      return true;
    }
    return false;
  }
  function isValidJWT(jwt, alg) {
    if (!jwtRegex.test(jwt))
      return false;
    try {
      const [header] = jwt.split(".");
      if (!header)
        return false;
      const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
      const decoded = JSON.parse(atob(base64));
      if (typeof decoded !== "object" || decoded === null)
        return false;
      if ("typ" in decoded && decoded?.typ !== "JWT")
        return false;
      if (!decoded.alg)
        return false;
      if (alg && decoded.alg !== alg)
        return false;
      return true;
    } catch {
      return false;
    }
  }
  function isValidCidr(ip, version) {
    if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
      return true;
    }
    if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
      return true;
    }
    return false;
  }
  var ZodString = class _ZodString extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = String(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.string) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.string,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const status = new ParseStatus();
      let ctx = void 0;
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          if (input.data.length < check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          if (input.data.length > check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "length") {
          const tooBig = input.data.length > check.value;
          const tooSmall = input.data.length < check.value;
          if (tooBig || tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            if (tooBig) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                maximum: check.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check.message
              });
            } else if (tooSmall) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                minimum: check.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check.message
              });
            }
            status.dirty();
          }
        } else if (check.kind === "email") {
          if (!emailRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "email",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "emoji") {
          if (!emojiRegex) {
            emojiRegex = new RegExp(_emojiRegex, "u");
          }
          if (!emojiRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "emoji",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "uuid") {
          if (!uuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "uuid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "nanoid") {
          if (!nanoidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "nanoid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cuid") {
          if (!cuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cuid2") {
          if (!cuid2Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid2",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "ulid") {
          if (!ulidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ulid",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "url") {
          try {
            new URL(input.data);
          } catch {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "url",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "regex") {
          check.regex.lastIndex = 0;
          const testResult = check.regex.test(input.data);
          if (!testResult) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "regex",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "trim") {
          input.data = input.data.trim();
        } else if (check.kind === "includes") {
          if (!input.data.includes(check.value, check.position)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { includes: check.value, position: check.position },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "toLowerCase") {
          input.data = input.data.toLowerCase();
        } else if (check.kind === "toUpperCase") {
          input.data = input.data.toUpperCase();
        } else if (check.kind === "startsWith") {
          if (!input.data.startsWith(check.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { startsWith: check.value },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "endsWith") {
          if (!input.data.endsWith(check.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { endsWith: check.value },
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "datetime") {
          const regex = datetimeRegex(check);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "datetime",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "date") {
          const regex = dateRegex;
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "date",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "time") {
          const regex = timeRegex(check);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "time",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "duration") {
          if (!durationRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "duration",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "ip") {
          if (!isValidIP(input.data, check.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ip",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "jwt") {
          if (!isValidJWT(input.data, check.alg)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "jwt",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "cidr") {
          if (!isValidCidr(input.data, check.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cidr",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "base64") {
          if (!base64Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "base64url") {
          if (!base64urlRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64url",
              code: ZodIssueCode.invalid_string,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    _regex(regex, validation, message) {
      return this.refinement((data) => regex.test(data), {
        validation,
        code: ZodIssueCode.invalid_string,
        ...errorUtil.errToObj(message)
      });
    }
    _addCheck(check) {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    email(message) {
      return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
    }
    url(message) {
      return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
    }
    emoji(message) {
      return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
    }
    uuid(message) {
      return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
    }
    nanoid(message) {
      return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
    }
    cuid(message) {
      return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
    }
    cuid2(message) {
      return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
    }
    ulid(message) {
      return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
    }
    base64(message) {
      return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
    }
    base64url(message) {
      return this._addCheck({
        kind: "base64url",
        ...errorUtil.errToObj(message)
      });
    }
    jwt(options) {
      return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
    }
    ip(options) {
      return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
    }
    cidr(options) {
      return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
    }
    datetime(options) {
      if (typeof options === "string") {
        return this._addCheck({
          kind: "datetime",
          precision: null,
          offset: false,
          local: false,
          message: options
        });
      }
      return this._addCheck({
        kind: "datetime",
        precision: typeof options?.precision === "undefined" ? null : options?.precision,
        offset: options?.offset ?? false,
        local: options?.local ?? false,
        ...errorUtil.errToObj(options?.message)
      });
    }
    date(message) {
      return this._addCheck({ kind: "date", message });
    }
    time(options) {
      if (typeof options === "string") {
        return this._addCheck({
          kind: "time",
          precision: null,
          message: options
        });
      }
      return this._addCheck({
        kind: "time",
        precision: typeof options?.precision === "undefined" ? null : options?.precision,
        ...errorUtil.errToObj(options?.message)
      });
    }
    duration(message) {
      return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
    }
    regex(regex, message) {
      return this._addCheck({
        kind: "regex",
        regex,
        ...errorUtil.errToObj(message)
      });
    }
    includes(value, options) {
      return this._addCheck({
        kind: "includes",
        value,
        position: options?.position,
        ...errorUtil.errToObj(options?.message)
      });
    }
    startsWith(value, message) {
      return this._addCheck({
        kind: "startsWith",
        value,
        ...errorUtil.errToObj(message)
      });
    }
    endsWith(value, message) {
      return this._addCheck({
        kind: "endsWith",
        value,
        ...errorUtil.errToObj(message)
      });
    }
    min(minLength, message) {
      return this._addCheck({
        kind: "min",
        value: minLength,
        ...errorUtil.errToObj(message)
      });
    }
    max(maxLength, message) {
      return this._addCheck({
        kind: "max",
        value: maxLength,
        ...errorUtil.errToObj(message)
      });
    }
    length(len, message) {
      return this._addCheck({
        kind: "length",
        value: len,
        ...errorUtil.errToObj(message)
      });
    }
    /**
     * Equivalent to `.min(1)`
     */
    nonempty(message) {
      return this.min(1, errorUtil.errToObj(message));
    }
    trim() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "trim" }]
      });
    }
    toLowerCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toLowerCase" }]
      });
    }
    toUpperCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toUpperCase" }]
      });
    }
    get isDatetime() {
      return !!this._def.checks.find((ch) => ch.kind === "datetime");
    }
    get isDate() {
      return !!this._def.checks.find((ch) => ch.kind === "date");
    }
    get isTime() {
      return !!this._def.checks.find((ch) => ch.kind === "time");
    }
    get isDuration() {
      return !!this._def.checks.find((ch) => ch.kind === "duration");
    }
    get isEmail() {
      return !!this._def.checks.find((ch) => ch.kind === "email");
    }
    get isURL() {
      return !!this._def.checks.find((ch) => ch.kind === "url");
    }
    get isEmoji() {
      return !!this._def.checks.find((ch) => ch.kind === "emoji");
    }
    get isUUID() {
      return !!this._def.checks.find((ch) => ch.kind === "uuid");
    }
    get isNANOID() {
      return !!this._def.checks.find((ch) => ch.kind === "nanoid");
    }
    get isCUID() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid");
    }
    get isCUID2() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid2");
    }
    get isULID() {
      return !!this._def.checks.find((ch) => ch.kind === "ulid");
    }
    get isIP() {
      return !!this._def.checks.find((ch) => ch.kind === "ip");
    }
    get isCIDR() {
      return !!this._def.checks.find((ch) => ch.kind === "cidr");
    }
    get isBase64() {
      return !!this._def.checks.find((ch) => ch.kind === "base64");
    }
    get isBase64url() {
      return !!this._def.checks.find((ch) => ch.kind === "base64url");
    }
    get minLength() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxLength() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodString.create = (params) => {
    return new ZodString({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodString,
      coerce: params?.coerce ?? false,
      ...processCreateParams(params)
    });
  };
  function floatSafeRemainder(val, step) {
    const valDecCount = (val.toString().split(".")[1] || "").length;
    const stepDecCount = (step.toString().split(".")[1] || "").length;
    const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
    const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
    const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
    return valInt % stepInt / 10 ** decCount;
  }
  var ZodNumber = class _ZodNumber extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
      this.step = this.multipleOf;
    }
    _parse(input) {
      if (this._def.coerce) {
        input.data = Number(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.number) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.number,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      let ctx = void 0;
      const status = new ParseStatus();
      for (const check of this._def.checks) {
        if (check.kind === "int") {
          if (!util.isInteger(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_type,
              expected: "integer",
              received: "float",
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "min") {
          const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "number",
              inclusive: check.inclusive,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "number",
              inclusive: check.inclusive,
              exact: false,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "multipleOf") {
          if (floatSafeRemainder(input.data, check.value) !== 0) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check.value,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "finite") {
          if (!Number.isFinite(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_finite,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    gte(value, message) {
      return this.setLimit("min", value, true, errorUtil.toString(message));
    }
    gt(value, message) {
      return this.setLimit("min", value, false, errorUtil.toString(message));
    }
    lte(value, message) {
      return this.setLimit("max", value, true, errorUtil.toString(message));
    }
    lt(value, message) {
      return this.setLimit("max", value, false, errorUtil.toString(message));
    }
    setLimit(kind, value, inclusive, message) {
      return new _ZodNumber({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check) {
      return new _ZodNumber({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    int(message) {
      return this._addCheck({
        kind: "int",
        message: errorUtil.toString(message)
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value, message) {
      return this._addCheck({
        kind: "multipleOf",
        value,
        message: errorUtil.toString(message)
      });
    }
    finite(message) {
      return this._addCheck({
        kind: "finite",
        message: errorUtil.toString(message)
      });
    }
    safe(message) {
      return this._addCheck({
        kind: "min",
        inclusive: true,
        value: Number.MIN_SAFE_INTEGER,
        message: errorUtil.toString(message)
      })._addCheck({
        kind: "max",
        inclusive: true,
        value: Number.MAX_SAFE_INTEGER,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
    get isInt() {
      return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
    }
    get isFinite() {
      let max = null;
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
          return true;
        } else if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        } else if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return Number.isFinite(min) && Number.isFinite(max);
    }
  };
  ZodNumber.create = (params) => {
    return new ZodNumber({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodNumber,
      coerce: params?.coerce || false,
      ...processCreateParams(params)
    });
  };
  var ZodBigInt = class _ZodBigInt extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
    }
    _parse(input) {
      if (this._def.coerce) {
        try {
          input.data = BigInt(input.data);
        } catch {
          return this._getInvalidInput(input);
        }
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.bigint) {
        return this._getInvalidInput(input);
      }
      let ctx = void 0;
      const status = new ParseStatus();
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              type: "bigint",
              minimum: check.value,
              inclusive: check.inclusive,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              type: "bigint",
              maximum: check.value,
              inclusive: check.inclusive,
              message: check.message
            });
            status.dirty();
          }
        } else if (check.kind === "multipleOf") {
          if (input.data % check.value !== BigInt(0)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check.value,
              message: check.message
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return { status: status.value, value: input.data };
    }
    _getInvalidInput(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.bigint,
        received: ctx.parsedType
      });
      return INVALID;
    }
    gte(value, message) {
      return this.setLimit("min", value, true, errorUtil.toString(message));
    }
    gt(value, message) {
      return this.setLimit("min", value, false, errorUtil.toString(message));
    }
    lte(value, message) {
      return this.setLimit("max", value, true, errorUtil.toString(message));
    }
    lt(value, message) {
      return this.setLimit("max", value, false, errorUtil.toString(message));
    }
    setLimit(kind, value, inclusive, message) {
      return new _ZodBigInt({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check) {
      return new _ZodBigInt({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value, message) {
      return this._addCheck({
        kind: "multipleOf",
        value,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodBigInt.create = (params) => {
    return new ZodBigInt({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodBigInt,
      coerce: params?.coerce ?? false,
      ...processCreateParams(params)
    });
  };
  var ZodBoolean = class extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = Boolean(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.boolean) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.boolean,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodBoolean.create = (params) => {
    return new ZodBoolean({
      typeName: ZodFirstPartyTypeKind.ZodBoolean,
      coerce: params?.coerce || false,
      ...processCreateParams(params)
    });
  };
  var ZodDate = class _ZodDate extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = new Date(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.date) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.date,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      if (Number.isNaN(input.data.getTime())) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_date
        });
        return INVALID;
      }
      const status = new ParseStatus();
      let ctx = void 0;
      for (const check of this._def.checks) {
        if (check.kind === "min") {
          if (input.data.getTime() < check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              message: check.message,
              inclusive: true,
              exact: false,
              minimum: check.value,
              type: "date"
            });
            status.dirty();
          }
        } else if (check.kind === "max") {
          if (input.data.getTime() > check.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              message: check.message,
              inclusive: true,
              exact: false,
              maximum: check.value,
              type: "date"
            });
            status.dirty();
          }
        } else {
          util.assertNever(check);
        }
      }
      return {
        status: status.value,
        value: new Date(input.data.getTime())
      };
    }
    _addCheck(check) {
      return new _ZodDate({
        ...this._def,
        checks: [...this._def.checks, check]
      });
    }
    min(minDate, message) {
      return this._addCheck({
        kind: "min",
        value: minDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    max(maxDate, message) {
      return this._addCheck({
        kind: "max",
        value: maxDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    get minDate() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min != null ? new Date(min) : null;
    }
    get maxDate() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max != null ? new Date(max) : null;
    }
  };
  ZodDate.create = (params) => {
    return new ZodDate({
      checks: [],
      coerce: params?.coerce || false,
      typeName: ZodFirstPartyTypeKind.ZodDate,
      ...processCreateParams(params)
    });
  };
  var ZodSymbol = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.symbol) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.symbol,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodSymbol.create = (params) => {
    return new ZodSymbol({
      typeName: ZodFirstPartyTypeKind.ZodSymbol,
      ...processCreateParams(params)
    });
  };
  var ZodUndefined = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.undefined,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodUndefined.create = (params) => {
    return new ZodUndefined({
      typeName: ZodFirstPartyTypeKind.ZodUndefined,
      ...processCreateParams(params)
    });
  };
  var ZodNull = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.null) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.null,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodNull.create = (params) => {
    return new ZodNull({
      typeName: ZodFirstPartyTypeKind.ZodNull,
      ...processCreateParams(params)
    });
  };
  var ZodAny = class extends ZodType {
    constructor() {
      super(...arguments);
      this._any = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodAny.create = (params) => {
    return new ZodAny({
      typeName: ZodFirstPartyTypeKind.ZodAny,
      ...processCreateParams(params)
    });
  };
  var ZodUnknown = class extends ZodType {
    constructor() {
      super(...arguments);
      this._unknown = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodUnknown.create = (params) => {
    return new ZodUnknown({
      typeName: ZodFirstPartyTypeKind.ZodUnknown,
      ...processCreateParams(params)
    });
  };
  var ZodNever = class extends ZodType {
    _parse(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.never,
        received: ctx.parsedType
      });
      return INVALID;
    }
  };
  ZodNever.create = (params) => {
    return new ZodNever({
      typeName: ZodFirstPartyTypeKind.ZodNever,
      ...processCreateParams(params)
    });
  };
  var ZodVoid = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.void,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodVoid.create = (params) => {
    return new ZodVoid({
      typeName: ZodFirstPartyTypeKind.ZodVoid,
      ...processCreateParams(params)
    });
  };
  var ZodArray = class _ZodArray extends ZodType {
    _parse(input) {
      const { ctx, status } = this._processInputParams(input);
      const def = this._def;
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (def.exactLength !== null) {
        const tooBig = ctx.data.length > def.exactLength.value;
        const tooSmall = ctx.data.length < def.exactLength.value;
        if (tooBig || tooSmall) {
          addIssueToContext(ctx, {
            code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
            minimum: tooSmall ? def.exactLength.value : void 0,
            maximum: tooBig ? def.exactLength.value : void 0,
            type: "array",
            inclusive: true,
            exact: true,
            message: def.exactLength.message
          });
          status.dirty();
        }
      }
      if (def.minLength !== null) {
        if (ctx.data.length < def.minLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.minLength.message
          });
          status.dirty();
        }
      }
      if (def.maxLength !== null) {
        if (ctx.data.length > def.maxLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.maxLength.message
          });
          status.dirty();
        }
      }
      if (ctx.common.async) {
        return Promise.all([...ctx.data].map((item, i) => {
          return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
        })).then((result2) => {
          return ParseStatus.mergeArray(status, result2);
        });
      }
      const result = [...ctx.data].map((item, i) => {
        return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      });
      return ParseStatus.mergeArray(status, result);
    }
    get element() {
      return this._def.type;
    }
    min(minLength, message) {
      return new _ZodArray({
        ...this._def,
        minLength: { value: minLength, message: errorUtil.toString(message) }
      });
    }
    max(maxLength, message) {
      return new _ZodArray({
        ...this._def,
        maxLength: { value: maxLength, message: errorUtil.toString(message) }
      });
    }
    length(len, message) {
      return new _ZodArray({
        ...this._def,
        exactLength: { value: len, message: errorUtil.toString(message) }
      });
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodArray.create = (schema, params) => {
    return new ZodArray({
      type: schema,
      minLength: null,
      maxLength: null,
      exactLength: null,
      typeName: ZodFirstPartyTypeKind.ZodArray,
      ...processCreateParams(params)
    });
  };
  function deepPartialify(schema) {
    if (schema instanceof ZodObject) {
      const newShape = {};
      for (const key in schema.shape) {
        const fieldSchema = schema.shape[key];
        newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
      }
      return new ZodObject({
        ...schema._def,
        shape: () => newShape
      });
    } else if (schema instanceof ZodArray) {
      return new ZodArray({
        ...schema._def,
        type: deepPartialify(schema.element)
      });
    } else if (schema instanceof ZodOptional) {
      return ZodOptional.create(deepPartialify(schema.unwrap()));
    } else if (schema instanceof ZodNullable) {
      return ZodNullable.create(deepPartialify(schema.unwrap()));
    } else if (schema instanceof ZodTuple) {
      return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
    } else {
      return schema;
    }
  }
  var ZodObject = class _ZodObject extends ZodType {
    constructor() {
      super(...arguments);
      this._cached = null;
      this.nonstrict = this.passthrough;
      this.augment = this.extend;
    }
    _getCached() {
      if (this._cached !== null)
        return this._cached;
      const shape = this._def.shape();
      const keys = util.objectKeys(shape);
      this._cached = { shape, keys };
      return this._cached;
    }
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.object) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const { status, ctx } = this._processInputParams(input);
      const { shape, keys: shapeKeys } = this._getCached();
      const extraKeys = [];
      if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
        for (const key in ctx.data) {
          if (!shapeKeys.includes(key)) {
            extraKeys.push(key);
          }
        }
      }
      const pairs = [];
      for (const key of shapeKeys) {
        const keyValidator = shape[key];
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
          alwaysSet: key in ctx.data
        });
      }
      if (this._def.catchall instanceof ZodNever) {
        const unknownKeys = this._def.unknownKeys;
        if (unknownKeys === "passthrough") {
          for (const key of extraKeys) {
            pairs.push({
              key: { status: "valid", value: key },
              value: { status: "valid", value: ctx.data[key] }
            });
          }
        } else if (unknownKeys === "strict") {
          if (extraKeys.length > 0) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.unrecognized_keys,
              keys: extraKeys
            });
            status.dirty();
          }
        } else if (unknownKeys === "strip") {
        } else {
          throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
        }
      } else {
        const catchall = this._def.catchall;
        for (const key of extraKeys) {
          const value = ctx.data[key];
          pairs.push({
            key: { status: "valid", value: key },
            value: catchall._parse(
              new ParseInputLazyPath(ctx, value, ctx.path, key)
              //, ctx.child(key), value, getParsedType(value)
            ),
            alwaysSet: key in ctx.data
          });
        }
      }
      if (ctx.common.async) {
        return Promise.resolve().then(async () => {
          const syncPairs = [];
          for (const pair of pairs) {
            const key = await pair.key;
            const value = await pair.value;
            syncPairs.push({
              key,
              value,
              alwaysSet: pair.alwaysSet
            });
          }
          return syncPairs;
        }).then((syncPairs) => {
          return ParseStatus.mergeObjectSync(status, syncPairs);
        });
      } else {
        return ParseStatus.mergeObjectSync(status, pairs);
      }
    }
    get shape() {
      return this._def.shape();
    }
    strict(message) {
      errorUtil.errToObj;
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strict",
        ...message !== void 0 ? {
          errorMap: (issue, ctx) => {
            const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
            if (issue.code === "unrecognized_keys")
              return {
                message: errorUtil.errToObj(message).message ?? defaultError
              };
            return {
              message: defaultError
            };
          }
        } : {}
      });
    }
    strip() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strip"
      });
    }
    passthrough() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "passthrough"
      });
    }
    // const AugmentFactory =
    //   <Def extends ZodObjectDef>(def: Def) =>
    //   <Augmentation extends ZodRawShape>(
    //     augmentation: Augmentation
    //   ): ZodObject<
    //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
    //     Def["unknownKeys"],
    //     Def["catchall"]
    //   > => {
    //     return new ZodObject({
    //       ...def,
    //       shape: () => ({
    //         ...def.shape(),
    //         ...augmentation,
    //       }),
    //     }) as any;
    //   };
    extend(augmentation) {
      return new _ZodObject({
        ...this._def,
        shape: () => ({
          ...this._def.shape(),
          ...augmentation
        })
      });
    }
    /**
     * Prior to zod@1.0.12 there was a bug in the
     * inferred type of merged objects. Please
     * upgrade if you are experiencing issues.
     */
    merge(merging) {
      const merged = new _ZodObject({
        unknownKeys: merging._def.unknownKeys,
        catchall: merging._def.catchall,
        shape: () => ({
          ...this._def.shape(),
          ...merging._def.shape()
        }),
        typeName: ZodFirstPartyTypeKind.ZodObject
      });
      return merged;
    }
    // merge<
    //   Incoming extends AnyZodObject,
    //   Augmentation extends Incoming["shape"],
    //   NewOutput extends {
    //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
    //       ? Augmentation[k]["_output"]
    //       : k extends keyof Output
    //       ? Output[k]
    //       : never;
    //   },
    //   NewInput extends {
    //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
    //       ? Augmentation[k]["_input"]
    //       : k extends keyof Input
    //       ? Input[k]
    //       : never;
    //   }
    // >(
    //   merging: Incoming
    // ): ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"],
    //   NewOutput,
    //   NewInput
    // > {
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    setKey(key, schema) {
      return this.augment({ [key]: schema });
    }
    // merge<Incoming extends AnyZodObject>(
    //   merging: Incoming
    // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
    // ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"]
    // > {
    //   // const mergedShape = objectUtil.mergeShapes(
    //   //   this._def.shape(),
    //   //   merging._def.shape()
    //   // );
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    catchall(index) {
      return new _ZodObject({
        ...this._def,
        catchall: index
      });
    }
    pick(mask) {
      const shape = {};
      for (const key of util.objectKeys(mask)) {
        if (mask[key] && this.shape[key]) {
          shape[key] = this.shape[key];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape
      });
    }
    omit(mask) {
      const shape = {};
      for (const key of util.objectKeys(this.shape)) {
        if (!mask[key]) {
          shape[key] = this.shape[key];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape
      });
    }
    /**
     * @deprecated
     */
    deepPartial() {
      return deepPartialify(this);
    }
    partial(mask) {
      const newShape = {};
      for (const key of util.objectKeys(this.shape)) {
        const fieldSchema = this.shape[key];
        if (mask && !mask[key]) {
          newShape[key] = fieldSchema;
        } else {
          newShape[key] = fieldSchema.optional();
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    required(mask) {
      const newShape = {};
      for (const key of util.objectKeys(this.shape)) {
        if (mask && !mask[key]) {
          newShape[key] = this.shape[key];
        } else {
          const fieldSchema = this.shape[key];
          let newField = fieldSchema;
          while (newField instanceof ZodOptional) {
            newField = newField._def.innerType;
          }
          newShape[key] = newField;
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    keyof() {
      return createZodEnum(util.objectKeys(this.shape));
    }
  };
  ZodObject.create = (shape, params) => {
    return new ZodObject({
      shape: () => shape,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.strictCreate = (shape, params) => {
    return new ZodObject({
      shape: () => shape,
      unknownKeys: "strict",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.lazycreate = (shape, params) => {
    return new ZodObject({
      shape,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  var ZodUnion = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const options = this._def.options;
      function handleResults(results) {
        for (const result of results) {
          if (result.result.status === "valid") {
            return result.result;
          }
        }
        for (const result of results) {
          if (result.result.status === "dirty") {
            ctx.common.issues.push(...result.ctx.common.issues);
            return result.result;
          }
        }
        const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return Promise.all(options.map(async (option) => {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          return {
            result: await option._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: childCtx
            }),
            ctx: childCtx
          };
        })).then(handleResults);
      } else {
        let dirty = void 0;
        const issues = [];
        for (const option of options) {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          const result = option._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          });
          if (result.status === "valid") {
            return result;
          } else if (result.status === "dirty" && !dirty) {
            dirty = { result, ctx: childCtx };
          }
          if (childCtx.common.issues.length) {
            issues.push(childCtx.common.issues);
          }
        }
        if (dirty) {
          ctx.common.issues.push(...dirty.ctx.common.issues);
          return dirty.result;
        }
        const unionErrors = issues.map((issues2) => new ZodError(issues2));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
    }
    get options() {
      return this._def.options;
    }
  };
  ZodUnion.create = (types, params) => {
    return new ZodUnion({
      options: types,
      typeName: ZodFirstPartyTypeKind.ZodUnion,
      ...processCreateParams(params)
    });
  };
  var getDiscriminator = (type) => {
    if (type instanceof ZodLazy) {
      return getDiscriminator(type.schema);
    } else if (type instanceof ZodEffects) {
      return getDiscriminator(type.innerType());
    } else if (type instanceof ZodLiteral) {
      return [type.value];
    } else if (type instanceof ZodEnum) {
      return type.options;
    } else if (type instanceof ZodNativeEnum) {
      return util.objectValues(type.enum);
    } else if (type instanceof ZodDefault) {
      return getDiscriminator(type._def.innerType);
    } else if (type instanceof ZodUndefined) {
      return [void 0];
    } else if (type instanceof ZodNull) {
      return [null];
    } else if (type instanceof ZodOptional) {
      return [void 0, ...getDiscriminator(type.unwrap())];
    } else if (type instanceof ZodNullable) {
      return [null, ...getDiscriminator(type.unwrap())];
    } else if (type instanceof ZodBranded) {
      return getDiscriminator(type.unwrap());
    } else if (type instanceof ZodReadonly) {
      return getDiscriminator(type.unwrap());
    } else if (type instanceof ZodCatch) {
      return getDiscriminator(type._def.innerType);
    } else {
      return [];
    }
  };
  var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const discriminator = this.discriminator;
      const discriminatorValue = ctx.data[discriminator];
      const option = this.optionsMap.get(discriminatorValue);
      if (!option) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union_discriminator,
          options: Array.from(this.optionsMap.keys()),
          path: [discriminator]
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return option._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      } else {
        return option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      }
    }
    get discriminator() {
      return this._def.discriminator;
    }
    get options() {
      return this._def.options;
    }
    get optionsMap() {
      return this._def.optionsMap;
    }
    /**
     * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
     * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
     * have a different value for each object in the union.
     * @param discriminator the name of the discriminator property
     * @param types an array of object schemas
     * @param params
     */
    static create(discriminator, options, params) {
      const optionsMap = /* @__PURE__ */ new Map();
      for (const type of options) {
        const discriminatorValues = getDiscriminator(type.shape[discriminator]);
        if (!discriminatorValues.length) {
          throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
        }
        for (const value of discriminatorValues) {
          if (optionsMap.has(value)) {
            throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
          }
          optionsMap.set(value, type);
        }
      }
      return new _ZodDiscriminatedUnion({
        typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
        discriminator,
        options,
        optionsMap,
        ...processCreateParams(params)
      });
    }
  };
  function mergeValues(a, b) {
    const aType = getParsedType(a);
    const bType = getParsedType(b);
    if (a === b) {
      return { valid: true, data: a };
    } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
      const bKeys = util.objectKeys(b);
      const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
      const newObj = { ...a, ...b };
      for (const key of sharedKeys) {
        const sharedValue = mergeValues(a[key], b[key]);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newObj[key] = sharedValue.data;
      }
      return { valid: true, data: newObj };
    } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
      if (a.length !== b.length) {
        return { valid: false };
      }
      const newArray = [];
      for (let index = 0; index < a.length; index++) {
        const itemA = a[index];
        const itemB = b[index];
        const sharedValue = mergeValues(itemA, itemB);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newArray.push(sharedValue.data);
      }
      return { valid: true, data: newArray };
    } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
      return { valid: true, data: a };
    } else {
      return { valid: false };
    }
  }
  var ZodIntersection = class extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      const handleParsed = (parsedLeft, parsedRight) => {
        if (isAborted(parsedLeft) || isAborted(parsedRight)) {
          return INVALID;
        }
        const merged = mergeValues(parsedLeft.value, parsedRight.value);
        if (!merged.valid) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_intersection_types
          });
          return INVALID;
        }
        if (isDirty(parsedLeft) || isDirty(parsedRight)) {
          status.dirty();
        }
        return { status: status.value, value: merged.data };
      };
      if (ctx.common.async) {
        return Promise.all([
          this._def.left._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          }),
          this._def.right._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          })
        ]).then(([left, right]) => handleParsed(left, right));
      } else {
        return handleParsed(this._def.left._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }), this._def.right._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }));
      }
    }
  };
  ZodIntersection.create = (left, right, params) => {
    return new ZodIntersection({
      left,
      right,
      typeName: ZodFirstPartyTypeKind.ZodIntersection,
      ...processCreateParams(params)
    });
  };
  var ZodTuple = class _ZodTuple extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (ctx.data.length < this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        return INVALID;
      }
      const rest = this._def.rest;
      if (!rest && ctx.data.length > this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        status.dirty();
      }
      const items = [...ctx.data].map((item, itemIndex) => {
        const schema = this._def.items[itemIndex] || this._def.rest;
        if (!schema)
          return null;
        return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
      }).filter((x) => !!x);
      if (ctx.common.async) {
        return Promise.all(items).then((results) => {
          return ParseStatus.mergeArray(status, results);
        });
      } else {
        return ParseStatus.mergeArray(status, items);
      }
    }
    get items() {
      return this._def.items;
    }
    rest(rest) {
      return new _ZodTuple({
        ...this._def,
        rest
      });
    }
  };
  ZodTuple.create = (schemas2, params) => {
    if (!Array.isArray(schemas2)) {
      throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
    }
    return new ZodTuple({
      items: schemas2,
      typeName: ZodFirstPartyTypeKind.ZodTuple,
      rest: null,
      ...processCreateParams(params)
    });
  };
  var ZodRecord = class _ZodRecord extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const pairs = [];
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      for (const key in ctx.data) {
        pairs.push({
          key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
          value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
          alwaysSet: key in ctx.data
        });
      }
      if (ctx.common.async) {
        return ParseStatus.mergeObjectAsync(status, pairs);
      } else {
        return ParseStatus.mergeObjectSync(status, pairs);
      }
    }
    get element() {
      return this._def.valueType;
    }
    static create(first, second, third) {
      if (second instanceof ZodType) {
        return new _ZodRecord({
          keyType: first,
          valueType: second,
          typeName: ZodFirstPartyTypeKind.ZodRecord,
          ...processCreateParams(third)
        });
      }
      return new _ZodRecord({
        keyType: ZodString.create(),
        valueType: first,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(second)
      });
    }
  };
  var ZodMap = class extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.map) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.map,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      const pairs = [...ctx.data.entries()].map(([key, value], index) => {
        return {
          key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
          value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
        };
      });
      if (ctx.common.async) {
        const finalMap = /* @__PURE__ */ new Map();
        return Promise.resolve().then(async () => {
          for (const pair of pairs) {
            const key = await pair.key;
            const value = await pair.value;
            if (key.status === "aborted" || value.status === "aborted") {
              return INVALID;
            }
            if (key.status === "dirty" || value.status === "dirty") {
              status.dirty();
            }
            finalMap.set(key.value, value.value);
          }
          return { status: status.value, value: finalMap };
        });
      } else {
        const finalMap = /* @__PURE__ */ new Map();
        for (const pair of pairs) {
          const key = pair.key;
          const value = pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      }
    }
  };
  ZodMap.create = (keyType, valueType, params) => {
    return new ZodMap({
      valueType,
      keyType,
      typeName: ZodFirstPartyTypeKind.ZodMap,
      ...processCreateParams(params)
    });
  };
  var ZodSet = class _ZodSet extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.set) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.set,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const def = this._def;
      if (def.minSize !== null) {
        if (ctx.data.size < def.minSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.minSize.message
          });
          status.dirty();
        }
      }
      if (def.maxSize !== null) {
        if (ctx.data.size > def.maxSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.maxSize.message
          });
          status.dirty();
        }
      }
      const valueType = this._def.valueType;
      function finalizeSet(elements2) {
        const parsedSet = /* @__PURE__ */ new Set();
        for (const element of elements2) {
          if (element.status === "aborted")
            return INVALID;
          if (element.status === "dirty")
            status.dirty();
          parsedSet.add(element.value);
        }
        return { status: status.value, value: parsedSet };
      }
      const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
      if (ctx.common.async) {
        return Promise.all(elements).then((elements2) => finalizeSet(elements2));
      } else {
        return finalizeSet(elements);
      }
    }
    min(minSize, message) {
      return new _ZodSet({
        ...this._def,
        minSize: { value: minSize, message: errorUtil.toString(message) }
      });
    }
    max(maxSize, message) {
      return new _ZodSet({
        ...this._def,
        maxSize: { value: maxSize, message: errorUtil.toString(message) }
      });
    }
    size(size, message) {
      return this.min(size, message).max(size, message);
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodSet.create = (valueType, params) => {
    return new ZodSet({
      valueType,
      minSize: null,
      maxSize: null,
      typeName: ZodFirstPartyTypeKind.ZodSet,
      ...processCreateParams(params)
    });
  };
  var ZodFunction = class _ZodFunction extends ZodType {
    constructor() {
      super(...arguments);
      this.validate = this.implement;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.function) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.function,
          received: ctx.parsedType
        });
        return INVALID;
      }
      function makeArgsIssue(args, error) {
        return makeIssue({
          data: args,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_arguments,
            argumentsError: error
          }
        });
      }
      function makeReturnsIssue(returns, error) {
        return makeIssue({
          data: returns,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_return_type,
            returnTypeError: error
          }
        });
      }
      const params = { errorMap: ctx.common.contextualErrorMap };
      const fn = ctx.data;
      if (this._def.returns instanceof ZodPromise) {
        const me = this;
        return OK(async function(...args) {
          const error = new ZodError([]);
          const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
            error.addIssue(makeArgsIssue(args, e));
            throw error;
          });
          const result = await Reflect.apply(fn, this, parsedArgs);
          const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
            error.addIssue(makeReturnsIssue(result, e));
            throw error;
          });
          return parsedReturns;
        });
      } else {
        const me = this;
        return OK(function(...args) {
          const parsedArgs = me._def.args.safeParse(args, params);
          if (!parsedArgs.success) {
            throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
          }
          const result = Reflect.apply(fn, this, parsedArgs.data);
          const parsedReturns = me._def.returns.safeParse(result, params);
          if (!parsedReturns.success) {
            throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
          }
          return parsedReturns.data;
        });
      }
    }
    parameters() {
      return this._def.args;
    }
    returnType() {
      return this._def.returns;
    }
    args(...items) {
      return new _ZodFunction({
        ...this._def,
        args: ZodTuple.create(items).rest(ZodUnknown.create())
      });
    }
    returns(returnType) {
      return new _ZodFunction({
        ...this._def,
        returns: returnType
      });
    }
    implement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    strictImplement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    static create(args, returns, params) {
      return new _ZodFunction({
        args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
        returns: returns || ZodUnknown.create(),
        typeName: ZodFirstPartyTypeKind.ZodFunction,
        ...processCreateParams(params)
      });
    }
  };
  var ZodLazy = class extends ZodType {
    get schema() {
      return this._def.getter();
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const lazySchema = this._def.getter();
      return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
    }
  };
  ZodLazy.create = (getter, params) => {
    return new ZodLazy({
      getter,
      typeName: ZodFirstPartyTypeKind.ZodLazy,
      ...processCreateParams(params)
    });
  };
  var ZodLiteral = class extends ZodType {
    _parse(input) {
      if (input.data !== this._def.value) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_literal,
          expected: this._def.value
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
    get value() {
      return this._def.value;
    }
  };
  ZodLiteral.create = (value, params) => {
    return new ZodLiteral({
      value,
      typeName: ZodFirstPartyTypeKind.ZodLiteral,
      ...processCreateParams(params)
    });
  };
  function createZodEnum(values, params) {
    return new ZodEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodEnum,
      ...processCreateParams(params)
    });
  }
  var ZodEnum = class _ZodEnum extends ZodType {
    _parse(input) {
      if (typeof input.data !== "string") {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(this._def.values);
      }
      if (!this._cache.has(input.data)) {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get options() {
      return this._def.values;
    }
    get enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Values() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    extract(values, newDef = this._def) {
      return _ZodEnum.create(values, {
        ...this._def,
        ...newDef
      });
    }
    exclude(values, newDef = this._def) {
      return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
        ...this._def,
        ...newDef
      });
    }
  };
  ZodEnum.create = createZodEnum;
  var ZodNativeEnum = class extends ZodType {
    _parse(input) {
      const nativeEnumValues = util.getValidEnumValues(this._def.values);
      const ctx = this._getOrReturnCtx(input);
      if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(util.getValidEnumValues(this._def.values));
      }
      if (!this._cache.has(input.data)) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get enum() {
      return this._def.values;
    }
  };
  ZodNativeEnum.create = (values, params) => {
    return new ZodNativeEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
      ...processCreateParams(params)
    });
  };
  var ZodPromise = class extends ZodType {
    unwrap() {
      return this._def.type;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.promise,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
      return OK(promisified.then((data) => {
        return this._def.type.parseAsync(data, {
          path: ctx.path,
          errorMap: ctx.common.contextualErrorMap
        });
      }));
    }
  };
  ZodPromise.create = (schema, params) => {
    return new ZodPromise({
      type: schema,
      typeName: ZodFirstPartyTypeKind.ZodPromise,
      ...processCreateParams(params)
    });
  };
  var ZodEffects = class extends ZodType {
    innerType() {
      return this._def.schema;
    }
    sourceType() {
      return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
    }
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      const effect = this._def.effect || null;
      const checkCtx = {
        addIssue: (arg) => {
          addIssueToContext(ctx, arg);
          if (arg.fatal) {
            status.abort();
          } else {
            status.dirty();
          }
        },
        get path() {
          return ctx.path;
        }
      };
      checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
      if (effect.type === "preprocess") {
        const processed = effect.transform(ctx.data, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(processed).then(async (processed2) => {
            if (status.value === "aborted")
              return INVALID;
            const result = await this._def.schema._parseAsync({
              data: processed2,
              path: ctx.path,
              parent: ctx
            });
            if (result.status === "aborted")
              return INVALID;
            if (result.status === "dirty")
              return DIRTY(result.value);
            if (status.value === "dirty")
              return DIRTY(result.value);
            return result;
          });
        } else {
          if (status.value === "aborted")
            return INVALID;
          const result = this._def.schema._parseSync({
            data: processed,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        }
      }
      if (effect.type === "refinement") {
        const executeRefinement = (acc) => {
          const result = effect.refinement(acc, checkCtx);
          if (ctx.common.async) {
            return Promise.resolve(result);
          }
          if (result instanceof Promise) {
            throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
          }
          return acc;
        };
        if (ctx.common.async === false) {
          const inner = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          executeRefinement(inner.value);
          return { status: status.value, value: inner.value };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
            if (inner.status === "aborted")
              return INVALID;
            if (inner.status === "dirty")
              status.dirty();
            return executeRefinement(inner.value).then(() => {
              return { status: status.value, value: inner.value };
            });
          });
        }
      }
      if (effect.type === "transform") {
        if (ctx.common.async === false) {
          const base = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (!isValid(base))
            return INVALID;
          const result = effect.transform(base.value, checkCtx);
          if (result instanceof Promise) {
            throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
          }
          return { status: status.value, value: result };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
            if (!isValid(base))
              return INVALID;
            return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
              status: status.value,
              value: result
            }));
          });
        }
      }
      util.assertNever(effect);
    }
  };
  ZodEffects.create = (schema, effect, params) => {
    return new ZodEffects({
      schema,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect,
      ...processCreateParams(params)
    });
  };
  ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
    return new ZodEffects({
      schema,
      effect: { type: "preprocess", transform: preprocess },
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      ...processCreateParams(params)
    });
  };
  var ZodOptional = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.undefined) {
        return OK(void 0);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodOptional.create = (type, params) => {
    return new ZodOptional({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodOptional,
      ...processCreateParams(params)
    });
  };
  var ZodNullable = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.null) {
        return OK(null);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodNullable.create = (type, params) => {
    return new ZodNullable({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodNullable,
      ...processCreateParams(params)
    });
  };
  var ZodDefault = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      let data = ctx.data;
      if (ctx.parsedType === ZodParsedType.undefined) {
        data = this._def.defaultValue();
      }
      return this._def.innerType._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    removeDefault() {
      return this._def.innerType;
    }
  };
  ZodDefault.create = (type, params) => {
    return new ZodDefault({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodDefault,
      defaultValue: typeof params.default === "function" ? params.default : () => params.default,
      ...processCreateParams(params)
    });
  };
  var ZodCatch = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const newCtx = {
        ...ctx,
        common: {
          ...ctx.common,
          issues: []
        }
      };
      const result = this._def.innerType._parse({
        data: newCtx.data,
        path: newCtx.path,
        parent: {
          ...newCtx
        }
      });
      if (isAsync(result)) {
        return result.then((result2) => {
          return {
            status: "valid",
            value: result2.status === "valid" ? result2.value : this._def.catchValue({
              get error() {
                return new ZodError(newCtx.common.issues);
              },
              input: newCtx.data
            })
          };
        });
      } else {
        return {
          status: "valid",
          value: result.status === "valid" ? result.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      }
    }
    removeCatch() {
      return this._def.innerType;
    }
  };
  ZodCatch.create = (type, params) => {
    return new ZodCatch({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodCatch,
      catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
      ...processCreateParams(params)
    });
  };
  var ZodNaN = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.nan) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.nan,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
  };
  ZodNaN.create = (params) => {
    return new ZodNaN({
      typeName: ZodFirstPartyTypeKind.ZodNaN,
      ...processCreateParams(params)
    });
  };
  var BRAND = Symbol("zod_brand");
  var ZodBranded = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const data = ctx.data;
      return this._def.type._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    unwrap() {
      return this._def.type;
    }
  };
  var ZodPipeline = class _ZodPipeline extends ZodType {
    _parse(input) {
      const { status, ctx } = this._processInputParams(input);
      if (ctx.common.async) {
        const handleAsync = async () => {
          const inResult = await this._def.in._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inResult.status === "aborted")
            return INVALID;
          if (inResult.status === "dirty") {
            status.dirty();
            return DIRTY(inResult.value);
          } else {
            return this._def.out._parseAsync({
              data: inResult.value,
              path: ctx.path,
              parent: ctx
            });
          }
        };
        return handleAsync();
      } else {
        const inResult = this._def.in._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return {
            status: "dirty",
            value: inResult.value
          };
        } else {
          return this._def.out._parseSync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      }
    }
    static create(a, b) {
      return new _ZodPipeline({
        in: a,
        out: b,
        typeName: ZodFirstPartyTypeKind.ZodPipeline
      });
    }
  };
  var ZodReadonly = class extends ZodType {
    _parse(input) {
      const result = this._def.innerType._parse(input);
      const freeze = (data) => {
        if (isValid(data)) {
          data.value = Object.freeze(data.value);
        }
        return data;
      };
      return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodReadonly.create = (type, params) => {
    return new ZodReadonly({
      innerType: type,
      typeName: ZodFirstPartyTypeKind.ZodReadonly,
      ...processCreateParams(params)
    });
  };
  function cleanParams(params, data) {
    const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
    const p2 = typeof p === "string" ? { message: p } : p;
    return p2;
  }
  function custom(check, _params = {}, fatal) {
    if (check)
      return ZodAny.create().superRefine((data, ctx) => {
        const r = check(data);
        if (r instanceof Promise) {
          return r.then((r2) => {
            if (!r2) {
              const params = cleanParams(_params, data);
              const _fatal = params.fatal ?? fatal ?? true;
              ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
            }
          });
        }
        if (!r) {
          const params = cleanParams(_params, data);
          const _fatal = params.fatal ?? fatal ?? true;
          ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
        }
        return;
      });
    return ZodAny.create();
  }
  var late = {
    object: ZodObject.lazycreate
  };
  var ZodFirstPartyTypeKind;
  (function(ZodFirstPartyTypeKind2) {
    ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
    ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
    ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
    ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
    ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
    ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
    ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
    ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
    ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
    ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
    ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
    ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
    ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
    ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
    ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
    ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
    ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
    ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
    ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
    ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
    ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
    ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
    ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
    ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
    ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
    ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
    ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
    ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
    ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
    ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
    ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
    ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
    ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
    ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
    ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
    ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
  })(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
  var instanceOfType = (cls, params = {
    message: `Input not instance of ${cls.name}`
  }) => custom((data) => data instanceof cls, params);
  var stringType = ZodString.create;
  var numberType = ZodNumber.create;
  var nanType = ZodNaN.create;
  var bigIntType = ZodBigInt.create;
  var booleanType = ZodBoolean.create;
  var dateType = ZodDate.create;
  var symbolType = ZodSymbol.create;
  var undefinedType = ZodUndefined.create;
  var nullType = ZodNull.create;
  var anyType = ZodAny.create;
  var unknownType = ZodUnknown.create;
  var neverType = ZodNever.create;
  var voidType = ZodVoid.create;
  var arrayType = ZodArray.create;
  var objectType = ZodObject.create;
  var strictObjectType = ZodObject.strictCreate;
  var unionType = ZodUnion.create;
  var discriminatedUnionType = ZodDiscriminatedUnion.create;
  var intersectionType = ZodIntersection.create;
  var tupleType = ZodTuple.create;
  var recordType = ZodRecord.create;
  var mapType = ZodMap.create;
  var setType = ZodSet.create;
  var functionType = ZodFunction.create;
  var lazyType = ZodLazy.create;
  var literalType = ZodLiteral.create;
  var enumType = ZodEnum.create;
  var nativeEnumType = ZodNativeEnum.create;
  var promiseType = ZodPromise.create;
  var effectsType = ZodEffects.create;
  var optionalType = ZodOptional.create;
  var nullableType = ZodNullable.create;
  var preprocessType = ZodEffects.createWithPreprocess;
  var pipelineType = ZodPipeline.create;
  var ostring = () => stringType().optional();
  var onumber = () => numberType().optional();
  var oboolean = () => booleanType().optional();
  var coerce = {
    string: ((arg) => ZodString.create({ ...arg, coerce: true })),
    number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
    boolean: ((arg) => ZodBoolean.create({
      ...arg,
      coerce: true
    })),
    bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
    date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
  };
  var NEVER = INVALID;

  // src/geometry.js
  var EPSILON = 1e-8;
  var CUBE_AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  var corners = Array.from(
    { length: 8 },
    (_, index) => [1, 2, 4].map((bit) => index & bit ? 1 : -1)
  );
  var edgeVertices = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7]
  ];
  var faceDefinitions = [
    ["north", 2, -1, [0, 2, 3, 1]],
    ["east", 0, 1, [1, 3, 7, 5]],
    ["south", 2, 1, [4, 5, 7, 6]],
    ["west", 0, -1, [0, 4, 6, 2]],
    ["up", 1, 1, [2, 6, 7, 3]],
    ["down", 1, -1, [0, 1, 5, 4]]
  ];
  function modelError(code, message, details) {
    return Object.assign(new Error(message), { code, details });
  }
  function resolve(nodes, id, label) {
    const exact = nodes.find((node) => node.uuid === id);
    if (exact) return exact;
    const matches2 = nodes.filter((node) => node.name === id);
    if (matches2.length > 1) {
      throw modelError("AMBIGUOUS_TARGET", `${label} ${id} \u91CD\u540D\uFF0C\u8BF7\u4F7F\u7528 UUID\u3002`, matches2.map((node) => node.uuid));
    }
    if (!matches2.length) throw modelError("TARGET_NOT_FOUND", `\u627E\u4E0D\u5230${label} ${id}\u3002`);
    return matches2[0];
  }
  function resolveCube(id) {
    return resolve(Cube.all, id, "\u65B9\u5757");
  }
  function resolveNode(id) {
    return resolve([...Cube.all, ...Group.all], id, "\u65B9\u5757\u6216\u9AA8\u9ABC");
  }
  function resolveCubes(targets, { includeChildren = true, all = false } = {}) {
    if (targets !== void 0 && !Array.isArray(targets)) targets = [targets];
    if (!targets?.length && all) return [...Cube.all];
    const nodes = targets?.length ? targets.map((id) => resolveNode(id)) : [...Cube.selected, ...Group.multi_selected || []];
    const cubes = /* @__PURE__ */ new Set();
    function visit(node) {
      if (node instanceof Cube) cubes.add(node);
      else if (node instanceof Group && includeChildren) node.children.forEach(visit);
    }
    nodes.forEach(visit);
    return [...cubes];
  }
  function vec(array3) {
    return new THREE.Vector3().fromArray(array3);
  }
  function nativeMatrix(mesh) {
    mesh.updateWorldMatrix(true, false);
    return mesh.matrixWorld.clone();
  }
  function displaying() {
    return Modes.display || Modes.selected?.id === "display";
  }
  function rootMatrix(pose4) {
    if (pose4 === "edit" && displaying()) {
      const offset = Format.centered_grid === false ? -8 : 0;
      return new THREE.Matrix4().makeTranslation(offset, 0, offset);
    }
    return Project?.model_3d ? nativeMatrix(Project.model_3d) : new THREE.Matrix4();
  }
  function formatRotation(rotation, order) {
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(
      ...(rotation || [0, 0, 0]).map((angle) => angle * Math.PI / 180),
      order || Format.euler_order || "ZYX"
    ));
  }
  function isGroup(node) {
    return node instanceof Group;
  }
  function parentUsesAbsolutePosition(parent) {
    return isGroup(parent) && (parent.getTypeBehavior?.("use_absolute_position") ?? true);
  }
  function localPosition(origin, parent) {
    const position = vec(origin || [0, 0, 0]);
    return parentUsesAbsolutePosition(parent) ? position.sub(vec(parent.origin)) : position;
  }
  function parentMatrix(parent, { pose: pose4 = "viewport" } = {}) {
    if (!Format.bone_rig || !isGroup(parent)) return rootMatrix(pose4);
    if (pose4 === "viewport" && parent.mesh) return nativeMatrix(parent.mesh);
    const position = localPosition(parent.origin, parent.parent);
    const rotation = formatRotation(parent.rotation, parent.mesh?.rotation.order);
    const scale = vec((parent.scale || [1, 1, 1]).map((value) => value || 1e-7));
    return parentMatrix(parent.parent, { pose: pose4 }).multiply(new THREE.Matrix4().compose(position, rotation, scale));
  }
  function cubeScale(spec) {
    if (!Format.rotate_cubes || !spec.rescale) return new THREE.Vector3(1, 1, 1);
    const factors = spec.rotation.map((angle) => {
      angle = Math.abs(angle);
      if (angle > 45) angle = 90 - angle;
      return 1 / Math.cos(angle * Math.PI / 180);
    });
    return new THREE.Vector3(factors[1] * factors[2], factors[0] * factors[2], factors[0] * factors[1]);
  }
  function composeCube(spec, parent, pose4) {
    const position = localPosition(spec.origin, Format.bone_rig ? parent : null);
    const rotation = formatRotation(spec.rotation, spec.mesh?.rotation.order);
    return parentMatrix(parent, { pose: pose4 }).multiply(new THREE.Matrix4().compose(position, rotation, cubeScale(spec)));
  }
  function endpoints(spec, inflate) {
    const stretch = spec.stretch || [1, 1, 1];
    const center = spec.from.map((from, axis) => (from + spec.to[axis]) / 2);
    const half = spec.from.map((from, axis) => ((spec.to[axis] - from) / 2 + inflate) * stretch[axis]);
    return [center.map((value, axis) => value - half[axis]), center.map((value, axis) => value + half[axis])];
  }
  function verticesFrom(from, to) {
    return corners.map((corner) => vec(corner.map((sign, axis) => sign < 0 ? from[axis] : to[axis])));
  }
  function viewportVertices(cube, from, to, origin, matrix) {
    if (typeof cube.mesh?.geometry?.getAttribute !== "function") return void 0;
    const position = cube.mesh.geometry.getAttribute("position");
    if (!position?.count) return void 0;
    const nativeVertices = Array.from({ length: position.count }, (_, index) => new THREE.Vector3().fromBufferAttribute(position, index));
    const localTo = to.map((value, axis) => value === from[axis] ? value + 1e-3 : value);
    return verticesFrom(from, localTo).map((vertex) => {
      vertex.sub(origin);
      const native = nativeVertices.reduce(
        (nearest, sample2) => sample2.distanceToSquared(vertex) < nearest.distanceToSquared(vertex) ? sample2 : nearest
      );
      return native.clone().applyMatrix4(matrix);
    });
  }
  function buildGeometry(spec, matrix, cube, { includeInflate = true, readViewport = false } = {}) {
    const origin = vec(spec.origin || [0, 0, 0]);
    const originalVertices = verticesFrom(spec.from, spec.to);
    const [from, to] = endpoints(spec, includeInflate ? spec.inflate || 0 : 0);
    const localVertices = verticesFrom(from, to).map((vertex) => vertex.sub(origin));
    const vertices = localVertices.map((vertex) => vertex.clone().applyMatrix4(matrix));
    const axes = CUBE_AXES.map((axis) => vec(axis).transformDirection(matrix));
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);
    const edges = edgeVertices.map((indices2, i) => ({ id: `e${i}`, vertices: indices2, length: vertices[indices2[0]].distanceTo(vertices[indices2[1]]) }));
    const faces = faceDefinitions.map(([id, axis, side, indices2]) => {
      const center2 = indices2.reduce((sum, index) => sum.add(vertices[index]), new THREE.Vector3()).multiplyScalar(0.25);
      const normal = vec(CUBE_AXES[axis]).multiplyScalar(side * (to[axis] < from[axis] ? -1 : 1)).applyNormalMatrix(normalMatrix);
      const area = new THREE.Vector3().subVectors(vertices[indices2[1]], vertices[indices2[0]]).cross(new THREE.Vector3().subVectors(vertices[indices2[3]], vertices[indices2[0]])).length();
      return { id, axis, side, vertices: indices2, center: center2, normal, area, enabled: spec.faces?.[id]?.texture !== null };
    });
    const center = vertices[0].clone().add(vertices[7]).multiplyScalar(0.5);
    const signedSize = vec(spec.to).sub(vec(spec.from));
    const originalSize = new THREE.Vector3(Math.abs(signedSize.x), Math.abs(signedSize.y), Math.abs(signedSize.z));
    const dimensions = new THREE.Vector3(...[1, 2, 4].map((index) => vertices[0].distanceTo(vertices[index])));
    const bounds = new THREE.Box3().setFromPoints(vertices);
    const renderVertices = readViewport && includeInflate ? viewportVertices(cube, from, to, origin, matrix) : void 0;
    const rank = dimensions.toArray().filter((value) => value > EPSILON).length;
    return {
      cube,
      id: cube?.uuid ?? spec.uuid,
      vertices,
      originalVertices,
      localVertices,
      renderVertices,
      worldPivot: new THREE.Vector3().setFromMatrixPosition(matrix),
      matrix,
      axes,
      edges,
      faces,
      bounds,
      center,
      dimensions,
      originalSize,
      signedSize,
      rank
    };
  }
  function cubeMatrix(cube, pose4) {
    const useMesh = cube.mesh && (pose4 === "viewport" || pose4 === "edit" && !Modes.animate && !displaying());
    return useMesh ? nativeMatrix(cube.mesh) : composeCube(cube, cube.parent, pose4);
  }
  function geometryFor(cube, options = {}) {
    const pose4 = options.pose || "viewport";
    const readViewport = Boolean(options.readViewport && (pose4 === "viewport" || !Modes.animate && !displaying()));
    return buildGeometry(cube, cubeMatrix(cube, pose4), cube, { ...options, readViewport });
  }
  function boundsForCube(cube, options) {
    const [from, to] = endpoints(cube, options.includeInflate === false ? 0 : cube.inflate || 0);
    const center = new THREE.Vector3(...from.map((value, axis) => (value + to[axis]) / 2 - cube.origin[axis]));
    const half = from.map((value, axis) => Math.abs(to[axis] - value) / 2);
    const matrix = cubeMatrix(cube, options.pose || "viewport");
    center.applyMatrix4(matrix);
    const m = matrix.elements;
    const radius = new THREE.Vector3(...[0, 1, 2].map(
      (i) => Math.abs(m[i]) * half[0] + Math.abs(m[i + 4]) * half[1] + Math.abs(m[i + 8]) * half[2]
    ));
    return new THREE.Box3(center.clone().sub(radius), center.add(radius));
  }
  function geometryForSpec(spec, parent, options = {}) {
    return buildGeometry(spec, composeCube(spec, parent, options.pose || "viewport"), void 0, options);
  }
  function uvInformation(cube) {
    return {
      boxUV: cube.box_uv,
      uvOffset: cube.uv_offset,
      mirror: cube.mirror_uv,
      faces: Object.fromEntries(Object.entries(cube.faces).map(([key, face]) => [key, {
        uv: [...face.uv],
        rotation: face.rotation,
        texture: face.texture
      }]))
    };
  }
  function formatGeometry(cube, args) {
    const projected = args.responseMode === "compact" || Boolean(args.vertexIds);
    const geometry2 = geometryFor(cube, { ...args, readViewport: !projected && (args.includeVertices ?? true) && args.space !== "local" });
    const precision = args.precision ?? 5;
    const round2 = (value) => Number(value.toFixed(precision));
    const array3 = (value) => value.toArray().map(round2);
    if (projected) {
      const ids = args.vertexIds ?? corners.map((_, index) => `v${index}`);
      return { id: cube.uuid, vertices: ids.map((vertexId) => {
        const i = Number(vertexId.slice(1));
        return {
          vertexId,
          ...args.space !== "world" ? { local: array3(geometry2.localVertices[i]) } : {},
          ...args.space !== "local" ? { world: array3(geometry2.vertices[i]) } : {}
        };
      }) };
    }
    const rankNames = ["point", "line", "plane", "solid"];
    const parentChain = [];
    for (let parent = cube.parent; isGroup(parent); parent = parent.parent) {
      const item = { uuid: parent.uuid, name: parent.name, origin: parent.origin.map(round2), rotation: parent.rotation.map(round2) };
      if (args.includeParentTransform) item.worldMatrix = parentMatrix(parent, args).elements.map(round2);
      parentChain.push(item);
    }
    const result = {
      id: cube.uuid,
      name: cube.name,
      from: cube.from.map(round2),
      to: cube.to.map(round2),
      origin: cube.origin.map(round2),
      rotation: cube.rotation.map(round2),
      originalSize: array3(geometry2.originalSize),
      signedSize: array3(geometry2.signedSize),
      actualSize: array3(geometry2.dimensions),
      classification: rankNames[geometry2.rank],
      worldPivot: array3(geometry2.worldPivot),
      worldMatrix: geometry2.matrix.elements.map(round2),
      localAxesWorld: geometry2.axes.map(array3),
      aabb: { min: array3(geometry2.bounds.min), max: array3(geometry2.bounds.max) },
      obb: {
        center: array3(geometry2.center),
        axes: geometry2.axes.map(array3),
        halfSize: array3(geometry2.dimensions.clone().multiplyScalar(0.5)),
        orthogonal: Math.max(...[[0, 1], [0, 2], [1, 2]].map(([a, b]) => Math.abs(geometry2.axes[a].dot(geometry2.axes[b])))) < EPSILON
      },
      parentChain
    };
    if (args.includeVertices ?? true) {
      result.vertices = geometry2.vertices.map((vertex, index) => ({
        vertexId: `v${index}`,
        corner: corners[index],
        original: array3(geometry2.originalVertices[index]),
        ...args.space !== "world" ? { local: array3(geometry2.localVertices[index]) } : {},
        ...args.space !== "local" ? { world: array3(vertex), ...geometry2.renderVertices ? { viewport: array3(geometry2.renderVertices[index]) } : {} } : {}
      }));
    }
    if (args.includeEdges) result.edges = geometry2.edges.map((edge) => ({ ...edge, vertices: edge.vertices.map((index) => `v${index}`), length: round2(edge.length) }));
    if (args.includeFaces || args.includeNormals) result.faces = geometry2.faces.map((face) => ({
      id: face.id,
      center: array3(face.center),
      area: round2(face.area),
      enabled: face.enabled,
      vertices: face.vertices.map((index) => `v${index}`),
      ...args.includeNormals ? { normal: array3(face.normal) } : {}
    }));
    if (args.includeInflate ?? true) {
      const before = geometryFor(cube, { ...args, includeInflate: false });
      result.inflate = {
        amount: cube.inflate || 0,
        stretch: cube.stretch || [1, 1, 1],
        uninflatedSize: array3(before.dimensions),
        sizeDelta: array3(geometry2.dimensions.clone().sub(before.dimensions))
      };
    }
    if (args.includeUV ?? true) result.uv = uvInformation(cube);
    return result;
  }
  function queryGeometry(args) {
    const start = performance.now();
    if (args.ids && args.targets) throw modelError("INVALID_TARGETS", "ids \u548C targets \u53EA\u80FD\u6307\u5B9A\u4E00\u4E2A\u3002");
    const projected = args.responseMode === "compact" || Boolean(args.vertexIds);
    if (projected && (args.includeVertices === false || args.includeEdges || args.includeFaces || args.includeNormals || args.includeUV || args.includeParentTransform)) {
      throw modelError("INVALID_VERTEX_PROJECTION", "\u89D2\u70B9\u6295\u5F71\u4E0D\u80FD\u5173\u95ED\u9876\u70B9\u6216\u540C\u65F6\u8BF7\u6C42\u8FB9\u3001\u9762\u3001\u6CD5\u7EBF\u3001UV \u6216\u7236\u53D8\u6362\u3002");
    }
    if (args.vertexIds && new Set(args.vertexIds).size !== args.vertexIds.length) {
      throw modelError("INVALID_VERTEX_PROJECTION", "vertexIds \u4E0D\u80FD\u91CD\u590D\u3002");
    }
    let cubes = resolveCubes(args.ids ?? args.targets, { includeChildren: args.includeChildren, all: args.all });
    if (args.bounds) {
      const { min, max } = args.bounds;
      if (min.some((value, axis) => value > max[axis])) throw modelError("INVALID_BOUNDS", "\u67E5\u8BE2\u8303\u56F4\u7684 min \u5FC5\u987B\u5C0F\u4E8E\u6216\u7B49\u4E8E max\u3002");
      const bounds = new THREE.Box3(vec(min), vec(max));
      cubes = cubes.filter((cube) => boundsForCube(cube, args).intersectsBox(bounds));
    }
    const offset = args.offset ?? 0;
    const limit2 = args.limit ?? 20;
    const result = cubes.slice(offset, offset + limit2).map((cube) => formatGeometry(cube, args));
    return {
      pose: args.pose || "viewport",
      animatedViewport: Boolean(Modes.animate),
      space: args.space || "both",
      total: cubes.length,
      offset,
      nextOffset: offset + limit2 < cubes.length ? offset + limit2 : null,
      ...projected ? { includeInflate: args.includeInflate ?? true, precision: args.precision ?? 5 } : { elapsedMs: performance.now() - start },
      cubes: result
    };
  }
  function geometryTools(z) {
    const vector2 = z.tuple([z.number(), z.number(), z.number()]);
    return [{
      name: "get_cube_geometry",
      description: "\u8BFB\u53D6\u957F\u65B9\u4F53\u7684\u7A33\u5B9A\u89D2\u70B9\u3001\u8FB9\u3001\u9762\u3001\u4E16\u754C\u77E9\u9635\u3001\u9AA8\u9ABC\u94FE\u548C\u5305\u56F4\u76D2\u3002\u672A\u6307\u5B9A UUID \u65F6\u8BFB\u53D6\u9009\u533A\uFF0C\u53EF\u5206\u9875\u3002",
      parameters: z.object({
        ids: z.array(z.string()).max(500).optional().describe("\u65B9\u5757\u6216\u9AA8\u9ABC UUID\u3002\u552F\u4E00\u540D\u79F0\u4E5F\u53EF\u7528\u3002"),
        targets: z.array(z.string().min(1)).min(1).max(500).optional().describe("ids \u7684\u522B\u540D\uFF0C\u4E8C\u9009\u4E00\u3002"),
        responseMode: z.enum(["standard", "compact"]).optional().describe("compact \u4EC5\u8FD4\u56DE\u9876\u70B9\u5750\u6807\u53CA\u67E5\u8BE2\u4E0A\u4E0B\u6587\u3002"),
        vertexIds: z.array(z.string().regex(/^v[0-7]$/)).min(1).max(8).optional().describe("\u4EC5\u8FD4\u56DE\u6307\u5B9A\u89D2\u70B9\uFF0C\u4E0D\u80FD\u540C\u65F6\u8BF7\u6C42\u8FB9\u3001\u9762\u3001\u6CD5\u7EBF\u3001UV \u6216\u7236\u53D8\u6362\u3002"),
        includeChildren: z.boolean().optional(),
        all: z.boolean().optional(),
        space: z.enum(["world", "local", "both"]).optional(),
        pose: z.enum(["edit", "viewport"]).optional().describe("edit \u8BFB\u53D6\u9759\u6001\u7F16\u8F91\u59FF\u6001\uFF0Cviewport \u8BFB\u53D6\u5F53\u524D\u89C6\u53E3\u59FF\u6001\u3002"),
        includeVertices: z.boolean().optional(),
        includeEdges: z.boolean().optional(),
        includeFaces: z.boolean().optional(),
        includeNormals: z.boolean().optional(),
        includeInflate: z.boolean().optional(),
        includeParentTransform: z.boolean().optional(),
        includeUV: z.boolean().optional(),
        offset: z.number().int().nonnegative().optional(),
        limit: z.number().int().min(1).max(100).optional(),
        precision: z.number().int().min(0).max(10).optional(),
        bounds: z.object({ min: vector2, max: vector2 }).optional()
      }),
      execute: queryGeometry
    }];
  }

  // src/transaction.js
  var revisions = /* @__PURE__ */ new WeakMap();
  var nextRevision = Date.now() * 1e3;
  function activeProject() {
    return typeof Project === "undefined" ? null : Project;
  }
  function advanceRevision() {
    const project4 = activeProject();
    if (project4) revisions.set(project4, ++nextRevision);
  }
  function installProjectState() {
    const events = ["finished_edit", "undo", "redo"];
    events.forEach((event) => Blockbench.on(event, advanceRevision));
    return () => {
      events.forEach((event) => Blockbench.removeListener(event, advanceRevision));
      revisions = /* @__PURE__ */ new WeakMap();
    };
  }
  function projectState() {
    const project4 = activeProject();
    if (project4 && !revisions.has(project4)) revisions.set(project4, ++nextRevision);
    return {
      projectId: project4?.uuid ?? null,
      revision: project4 ? revisions.get(project4) : null,
      mode: Modes.selected?.id ?? null
    };
  }
  function checkProject({ projectId, expectedRevision, modes } = {}) {
    const state = projectState();
    if (projectId !== void 0 && projectId !== state.projectId) {
      throw modelError("PROJECT_CHANGED", "\u5F53\u524D\u5DE5\u7A0B\u4E0E\u8BF7\u6C42\u7684 projectId \u4E0D\u4E00\u81F4\u3002", state);
    }
    if (state.projectId === null) throw modelError("NO_PROJECT", "\u8BF7\u5148\u6253\u5F00 Blockbench \u5DE5\u7A0B\u3002", state);
    if (expectedRevision !== void 0 && state.revision !== expectedRevision) {
      throw modelError("REVISION_CONFLICT", "\u5DE5\u7A0B\u5728\u4E0A\u6B21\u8BFB\u53D6\u540E\u5DF2\u4FEE\u6539\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u72B6\u6001\u3002", state);
    }
    if (modes && !modes.includes(state.mode)) {
      throw modelError("INVALID_MODE", `\u5F53\u524D\u6A21\u5F0F\u4E3A ${state.mode}\uFF0C\u6B64\u64CD\u4F5C\u9700\u8981 ${modes.join(" / ")}\u3002`, { ...state, requiredModes: modes });
    }
    return state;
  }
  function unique(items) {
    return [...new Set(items || [])];
  }
  function addToParent(node, parent) {
    if (parent instanceof Group && Group.all.includes(parent)) node.addTo(parent);
    else if (parent == null || parent === "root") node.addTo("root");
    else throw modelError("INVALID_PARENT", "\u76EE\u6807\u7236\u9AA8\u9ABC\u5DF2\u4E0D\u5B58\u5728\u4E8E\u5F53\u524D\u5DE5\u7A0B\u3002");
  }
  function trackedScope(aspects) {
    return {
      elements: new Set(aspects.elements),
      groups: aspects.groups && new Set(aspects.groups),
      textures: aspects.textures && new Set(aspects.textures)
    };
  }
  function createContext(scope, aspects, callbacks) {
    return {
      createCube(spec, parent) {
        if (!aspects.outliner) throw modelError("UNDO_SCOPE", "\u521B\u5EFA\u65B9\u5757\u9700\u8981\u4FDD\u5B58\u5927\u7EB2\u6811\u3002");
        const cube = spec instanceof Cube ? spec : new Cube(spec);
        if (Outliner.elements.includes(cube)) throw modelError("ALREADY_INITIALIZED", "\u65B9\u5757\u5DF2\u7ECF\u5B58\u5728\u4E8E\u5DE5\u7A0B\u4E2D\u3002");
        scope.elements.add(cube);
        addToParent(cube, parent);
        cube.init();
        return cube;
      },
      createGroup(spec, parent) {
        if (!aspects.outliner || !scope.groups) throw modelError("UNDO_SCOPE", "\u521B\u5EFA\u9AA8\u9ABC\u9700\u8981\u4FDD\u5B58\u9AA8\u9ABC\u548C\u5927\u7EB2\u6811\u3002");
        const group = spec instanceof Group ? spec : new Group(spec);
        if (Group.all.includes(group)) throw modelError("ALREADY_INITIALIZED", "\u9AA8\u9ABC\u5DF2\u7ECF\u5B58\u5728\u4E8E\u5DE5\u7A0B\u4E2D\u3002");
        scope.groups.add(group);
        addToParent(group, parent);
        group.init();
        return group;
      },
      remove(node) {
        if (!aspects.outliner) throw modelError("UNDO_SCOPE", "\u5220\u9664\u5143\u7D20\u9700\u8981\u4FDD\u5B58\u5927\u7EB2\u6811\u3002");
        function assertTracked(item) {
          if (item instanceof Group && scope.groups?.has(item)) {
            const touched = globalThis.Animator?.animations?.filter((animation) => animation.animators?.[item.uuid]) || [];
            if (touched.some((animation) => !aspects.animations?.includes(animation))) {
              throw modelError("UNDO_SCOPE", `\u5220\u9664\u9AA8\u9ABC ${item.name} \u9700\u8981\u4FDD\u5B58\u5173\u8054\u52A8\u753B\u3002`);
            }
            item.children.forEach(assertTracked);
          } else if (!scope.elements.has(item)) {
            throw modelError("UNDO_SCOPE", `\u5220\u9664\u8303\u56F4\u6CA1\u6709\u5305\u542B ${item.name}\u3002`);
          }
        }
        assertTracked(node);
        node.remove();
      },
      reparent(node, parent) {
        const canMove = node instanceof Group ? scope.groups?.has(node) : scope.elements.has(node);
        if (!aspects.outliner || !canMove) throw modelError("UNDO_SCOPE", "\u6539\u52A8\u5C42\u7EA7\u9700\u8981\u4FDD\u5B58\u79FB\u52A8\u5BF9\u8C61\u548C\u5927\u7EB2\u6811\u3002");
        for (let ancestor = parent; ancestor instanceof Group; ancestor = ancestor.parent) {
          if (ancestor === node) throw modelError("INVALID_PARENT", "\u9AA8\u9ABC\u4E0D\u80FD\u79FB\u5165\u81EA\u5DF1\u6216\u81EA\u5DF1\u7684\u5B50\u9AA8\u9ABC\u3002");
        }
        addToParent(node, parent);
        node.preview_controller?.updateAll(node);
        node.forEachChild?.((child) => child.preview_controller?.updateAll(child));
      },
      afterCommit(callback) {
        callbacks.push(callback);
      },
      cancel() {
        throw modelError("EDIT_CANCELLED", "\u5DF2\u53D6\u6D88\u672C\u6B21\u7F16\u8F91\u3002");
      }
    };
  }
  function afterAspects(before, scope) {
    const elements = new Set(Outliner.elements);
    const groups = before.groups && new Set(Group.all);
    const textures = before.textures && new Set(Texture.all);
    return {
      ...before,
      elements: [...scope.elements].filter((item) => elements.has(item)),
      ...groups ? { groups: [...scope.groups].filter((item) => groups.has(item)) } : {},
      ...textures ? { textures: [...scope.textures].filter((item) => textures.has(item)) } : {}
    };
  }
  function runTransaction(label, options, mutate) {
    const state = checkProject({ modes: ["edit"], ...options });
    const project4 = activeProject();
    const undo = Undo;
    if (undo.current_save || globalThis.Transformer?.dragging || globalThis.Painter?.painting) {
      throw modelError("EDIT_IN_PROGRESS", "\u8BF7\u5148\u7ED3\u675F\u5F53\u524D Blockbench \u7F16\u8F91\u3002");
    }
    const previousSelection = undo.current_selection_save;
    const callbacks = [];
    const aspects = { elements: unique(options.elements), selection: true };
    if (options.groups || options.outliner) aspects.groups = unique(options.groups);
    if (options.outliner) aspects.outliner = true;
    if (options.textures || options.bitmap) aspects.textures = unique(options.textures);
    if (options.animations) aspects.animations = unique(options.animations);
    if (options.bitmap) aspects.bitmap = true;
    if (options.uv_mode) aspects.uv_mode = true;
    const scope = trackedScope(aspects);
    const saved = project4.saved;
    const oldHistory = [...undo.history];
    const oldIndex = undo.index;
    let before;
    let selection2;
    let result;
    let entry;
    try {
      before = undo.initEdit(aspects);
      selection2 = undo.current_selection_save;
      result = mutate(createContext(scope, aspects, callbacks));
      if (result?.then) throw modelError("ASYNC_TRANSACTION", "\u539F\u5B50\u7F16\u8F91\u53EA\u652F\u6301\u540C\u6B65\u63D0\u4EA4\u3002");
      if (result?.ok === false) throw modelError(result.code || "EDIT_FAILED", result.error || "\u5EFA\u6A21\u64CD\u4F5C\u5931\u8D25\u3002", result);
      if (activeProject() !== project4) throw modelError("PROJECT_CHANGED", "\u7F16\u8F91\u671F\u95F4\u5207\u6362\u4E86\u5DE5\u7A0B\u3002");
      entry = undo.finishEdit(label, afterAspects(aspects, scope));
      if (!entry) throw modelError("UNDO_COMMIT_FAILED", "Blockbench \u6CA1\u6709\u751F\u6210\u64A4\u9500\u8BB0\u5F55\u3002");
      if (undo.current_selection_save === selection2) delete undo.current_selection_save;
    } catch (error) {
      before ??= undo.current_save;
      selection2 ??= undo.current_selection_save;
      if (!before) throw error;
      try {
        if (activeProject() !== project4) throw modelError("PROJECT_CHANGED", "\u56DE\u6EDA\u65F6\u6D3B\u52A8\u5DE5\u7A0B\u5DF2\u53D8\u66F4\u3002");
        const reference = new before.constructor(afterAspects(aspects, scope));
        undo.loadSave(before, reference);
        selection2?.load();
        undo.cancelEdit(false);
        if (previousSelection) undo.current_selection_save = previousSelection;
        else delete undo.current_selection_save;
        undo.history.splice(0, undo.history.length, ...oldHistory);
        undo.index = oldIndex;
        project4.saved = saved;
        revisions.set(project4, state.revision);
        Blockbench.dispatchEvent("ysm_model_cancelled", { operation: options.operation, undoLabel: label, code: error.code });
      } catch (rollbackError) {
        throw modelError("ROLLBACK_FAILED", "\u7F16\u8F91\u5931\u8D25\uFF0CBlockbench \u56DE\u6EDA\u4E5F\u672A\u5B8C\u6210\u3002", {
          editError: error.message,
          rollbackError: rollbackError.message
        });
      }
      throw error;
    }
    callbacks.forEach((callback) => callback());
    if (options.operation) {
      Blockbench.dispatchEvent("ysm_model_operation", { operation: options.operation, projectId: state.projectId, undoLabel: label, entry, replayOrigin: "ysm_modeling" });
    }
    return result;
  }
  function projectParameters(z) {
    return { projectId: z.string().optional(), expectedRevision: z.number().int().nonnegative().optional() };
  }
  function stateTools(z) {
    return [{
      name: "get_model_project_state",
      description: "\u8BFB\u53D6\u5F53\u524D\u5DE5\u7A0B UUID\u3001\u7F16\u8F91\u4FEE\u8BA2\u53F7\u548C Blockbench \u6A21\u5F0F\u3002\u7528\u4E8E\u9884\u89C8\u548C\u5199\u64CD\u4F5C\u4E4B\u95F4\u7684\u5DE5\u7A0B\u4E00\u81F4\u6027\u68C0\u67E5\u3002",
      parameters: z.object({}),
      execute: projectState
    }];
  }

  // src/uv.js
  var FACE_AXES = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
  var FACE_KEYS = Object.keys(FACE_AXES);
  var STYLE_ROLES = ["body", "solid_fill", "decoration", "pattern_overlay", "transparent_sheet", "trim", "hair_tip", "eye_highlight"];
  var STYLE_VERSION = 1;
  var MAX_STYLE_GAP = 64;
  var EPSILON2 = 1e-7;
  var MAX_GROWN_SIZE = 4096;
  var pendingImages = /* @__PURE__ */ new WeakMap();
  var appliedPlans = /* @__PURE__ */ new WeakMap();
  function uvStylePolicySchema(z) {
    const axisDensity = z.tuple([z.number().finite().positive().nullable(), z.number().finite().positive().nullable()]);
    const roleDensity = z.object({ density: axisDensity, byFace: z.record(z.enum(FACE_KEYS), axisDensity) });
    const profile = z.object({
      schemaVersion: z.literal(STYLE_VERSION),
      profileId: z.string().min(1),
      mainDensity: axisDensity,
      roleDensities: z.record(z.enum(STYLE_ROLES), roleDensity),
      padding: z.number().int().min(0).max(MAX_STYLE_GAP).nullable()
    }).passthrough();
    return z.object({
      mode: z.literal("inherit_author_style"),
      reference: z.string().min(1).optional(),
      profile: profile.optional(),
      role: z.enum(STYLE_ROLES).optional(),
      independent: z.boolean().optional(),
      copyPixels: z.boolean().optional(),
      allowGrowth: z.boolean().optional()
    });
  }
  function resolveUvStyleReference(policy, fallbackCube) {
    return policy?.reference ? resolveCube(policy.reference) : fallbackCube;
  }
  function positive(value) {
    return Number.isFinite(value) && value > EPSILON2;
  }
  function snap(value) {
    return Math.abs(value - Math.round(value)) < EPSILON2 ? Math.round(value) : value;
  }
  function projectCubes() {
    return globalThis.Cube?.all ?? [];
  }
  function faceTexture(face) {
    if (!face || face.texture === null) return null;
    const texture = face.getTexture?.();
    return texture && typeof texture === "object" ? texture : null;
  }
  function forcedTexture(cube, parent = cube.parent) {
    if (Format.per_group_texture && parent?.texture) {
      return globalThis.Texture?.all.find((texture) => texture.uuid === parent.texture) ?? null;
    }
    return Format.single_texture ? globalThis.Texture?.getDefault?.() ?? null : null;
  }
  function textureMetrics(texture) {
    if (!texture || texture.error) return null;
    let pending = pendingImages.get(texture);
    if (pending && pending.source !== texture.source) {
      pendingImages.delete(texture);
      pending = null;
    }
    const width = pending?.canvas.width ?? texture.width;
    const imageHeight = pending?.canvas.height ?? texture.height;
    const frames = pending ? 1 : texture.frameCount || 1;
    const height = imageHeight / frames;
    const uvWidth = texture.getUVWidth();
    const uvHeight = texture.getUVHeight();
    if (![width, height, imageHeight, frames].every((value) => Number.isSafeInteger(value) && value > 0) || ![uvWidth, uvHeight].every(positive)) return null;
    return {
      texture,
      width,
      height,
      imageHeight,
      frames,
      uvWidth,
      uvHeight,
      scale: [width / uvWidth, height / uvHeight],
      pending,
      source: texture.source
    };
  }
  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  function readBitmap(metrics) {
    const { texture, width, imageHeight, pending } = metrics;
    if (!pending && texture.img?.complete === false) return null;
    const canvas = pending?.canvas ?? texture.canvas;
    if (canvas?.width === width && canvas.height === imageHeight) {
      return canvas.getContext("2d")?.getImageData(0, 0, width, imageHeight) ?? null;
    }
    const img = texture.img;
    if (img?.naturalWidth !== width || img.naturalHeight !== imageHeight || img.complete === false) return null;
    const context2 = makeCanvas(width, imageHeight).getContext("2d");
    if (!context2) return null;
    context2.drawImage(img, 0, 0);
    return context2.getImageData(0, 0, width, imageHeight);
  }
  function createUvReader({ classifyTransparency = false } = {}) {
    const metricsByTexture = /* @__PURE__ */ new Map();
    const bitmaps = /* @__PURE__ */ new Map();
    const samples = /* @__PURE__ */ new Map();
    return {
      metrics(texture) {
        if (!metricsByTexture.has(texture)) metricsByTexture.set(texture, textureMetrics(texture));
        return metricsByTexture.get(texture);
      },
      bitmap(metrics) {
        if (!bitmaps.has(metrics)) {
          let bitmap = null;
          try {
            bitmap = readBitmap(metrics);
          } catch {
          }
          bitmaps.set(metrics, bitmap);
        }
        return bitmaps.get(metrics);
      },
      sample(metrics, rect) {
        if (!insideAtlas(rect, metrics)) return { kind: "unknown" };
        const bounds = pixelBounds(rect);
        if (!samples.has(metrics)) samples.set(metrics, /* @__PURE__ */ new Map());
        const byBounds = samples.get(metrics);
        const key = bounds.join(",");
        if (!byBounds.has(key)) byBounds.set(key, classifyPixels(this.bitmap(metrics), metrics, bounds, classifyTransparency));
        return byBounds.get(key);
      }
    };
  }
  function classifyPixels(bitmap, { width, height, frames }, [left, top, right, bottom], classifyTransparency) {
    if (!bitmap) return { kind: "unknown" };
    const { data } = bitmap;
    let firstVisibleColor = null;
    let sameAcrossFrames = true;
    let pattern = false;
    let hasTransparency = false;
    for (let frame = 0; frame < frames; frame++) {
      let color = null;
      let transparent = false;
      for (let y = top + frame * height; y < bottom + frame * height; y++) {
        for (let x = left; x < right; x++) {
          const i = (y * width + x) * 4;
          hasTransparency ||= data[i + 3] < 255;
          if (!data[i + 3]) {
            pattern ||= Boolean(color);
            transparent = true;
          } else {
            color ??= Array.from(data.subarray(i, i + 4));
            pattern ||= transparent || color[0] !== data[i] || color[1] !== data[i + 1] || color[2] !== data[i + 2] || color[3] !== data[i + 3];
          }
          if (pattern && (!classifyTransparency || hasTransparency)) return { kind: "pattern", hasTransparency };
        }
      }
      if (color) firstVisibleColor ??= color;
      if (!color || firstVisibleColor.some((channel, index) => channel !== color[index])) sameAcrossFrames = false;
    }
    if (pattern) return { kind: "pattern", hasTransparency };
    if (!firstVisibleColor) return { kind: "blank", hasTransparency };
    return { kind: "solid", color: sameAcrossFrames ? firstVisibleColor : void 0, hasTransparency };
  }
  function cubeDimensions(cube) {
    const size = cube.size?.();
    return [0, 1, 2].map((axis) => {
      const extent2 = size?.[axis] ?? cube.to?.[axis] - cube.from?.[axis];
      return Math.abs((extent2 + 2 * (cube.inflate ?? 0)) * (cube.stretch?.[axis] ?? 1));
    });
  }
  function boxFaceUvs(cube) {
    const [x, y, z] = (cube.size?.() ?? cube.to.map((value, index) => value - cube.from[index])).map((value) => Format.box_uv_float_size === true ? value : Math.floor(value + EPSILON2));
    const [u, v] = cube.uv_offset ?? [0, 0];
    const faces = {
      east: [0, z, z, z + y],
      west: [z + x, z, 2 * z + x, z + y],
      north: [z, z, z + x, z + y],
      south: [2 * z + x, z, 2 * z + 2 * x, z + y],
      up: [z + x, z, z, 0],
      down: [z + 2 * x, 0, z + x, z]
    };
    if (cube.mirror_uv) [faces.east, faces.west] = [faces.west, faces.east];
    for (const uv of Object.values(faces)) {
      if (cube.mirror_uv) [uv[0], uv[2]] = [uv[2], uv[0]];
      for (let i = 0; i < 4; i++) uv[i] += i % 2 ? v : u;
    }
    return faces;
  }
  function validUv(uv) {
    return Array.isArray(uv) && uv.length === 4 && uv.every(Number.isFinite);
  }
  function continuousRect(uv, [sx, sy]) {
    if (!validUv(uv)) return null;
    const rect = [
      Math.min(uv[0], uv[2]) * sx,
      Math.min(uv[1], uv[3]) * sy,
      Math.max(uv[0], uv[2]) * sx,
      Math.max(uv[1], uv[3]) * sy
    ].map(snap);
    return rect.every(Number.isFinite) && rect[2] > rect[0] && rect[3] > rect[1] ? rect : null;
  }
  function pixelBounds(rect) {
    return [Math.floor(rect[0]), Math.floor(rect[1]), Math.ceil(rect[2]), Math.ceil(rect[3])];
  }
  function insideAtlas(rect, { width, height }) {
    return rect && rect[0] >= 0 && rect[1] >= 0 && rect[2] <= width && rect[3] <= height;
  }
  function faceRecord(cube, key, boxUvs, dimensions, reader, classify = true) {
    const face = cube.faces?.[key];
    if (!face || face.texture === null) return null;
    const uv = boxUvs?.[key] ?? face.uv;
    const texture = faceTexture(face);
    const metrics = reader.metrics(texture);
    const rect = metrics && continuousRect(uv, metrics.scale);
    const rotation = ((face.rotation ?? 0) % 360 + 360) % 360;
    const turned = rotation === 90 || rotation === 270;
    const geometry2 = FACE_AXES[key].map((axis) => dimensions[axis]);
    const record = { cube, key, texture, metrics, uv, rect, rotation, turned, geometry: geometry2, dimensions };
    if (validUv(uv) && geometry2.every(positive)) {
      const logical = [Math.abs(uv[2] - uv[0]), Math.abs(uv[3] - uv[1])];
      if (turned) logical.reverse();
      if (logical.every((value) => Number.isFinite(value) && value > 0)) record.logicalDensity = logical.map((value, axis) => value / geometry2[axis]);
      if (rect) {
        const physical = [rect[2] - rect[0], rect[3] - rect[1]];
        if (turned) physical.reverse();
        record.physicalDensity = physical.map((value, axis) => value / geometry2[axis]);
        record.physicalSize = physical;
      }
    }
    if (rect && classify) record.sample = reader.sample(metrics, rect);
    record.decoration = cube.decoration === true || cube.isDecoration === true || dimensions.every((value) => value <= 1 + EPSILON2);
    return record;
  }
  function cubeFaceRecords(cubes, reader, classify = true) {
    return cubes.flatMap((cube) => {
      const boxUvs = cube.box_uv ? boxFaceUvs(cube) : null;
      const dimensions = cubeDimensions(cube);
      return FACE_KEYS.map((key) => faceRecord(cube, key, boxUvs, dimensions, reader, classify)).filter(Boolean);
    });
  }
  function axisStatistics(values) {
    if (!values.length) return { median: null, min: null, max: null, samples: 0 };
    values.sort((a, b) => a - b);
    const i = Math.floor(values.length / 2);
    const median = values.length % 2 ? values[i] : (values[i - 1] + values[i]) / 2;
    return { median, min: values[0], max: values.at(-1), samples: values.length };
  }
  function densityReference(records, excludeDecorations = true) {
    const eligible = records.filter((record) => record.logicalDensity && record.physicalDensity && record.sample?.kind === "pattern" && record.rotation % 90 === 0 && (!excludeDecorations || !record.decoration));
    const axes = [0, 1].map((axis) => {
      const records2 = eligible.filter((record) => record.physicalSize[axis] > 1 + EPSILON2 || record.geometry[axis] >= 1);
      return {
        logical: axisStatistics(records2.map((record) => record.logicalDensity[axis])),
        physical: axisStatistics(records2.map((record) => record.physicalDensity[axis]))
      };
    });
    return {
      logical: axes.map((axis) => axis.logical.median),
      physical: axes.map((axis) => axis.physical.median),
      axes,
      sampleCount: eligible.length
    };
  }
  function styleRole(record, excludeDecorations = true, target = record.cube) {
    const dimensions = target === record.cube ? record.dimensions : cubeDimensions(target);
    const declared = (target === record.cube ? record.roleHint : void 0) ?? target.uvStyleRole;
    if (STYLE_ROLES.includes(declared) && (excludeDecorations || declared !== "decoration")) return declared;
    const kind = record.sample?.kind;
    if (record.sample?.hasTransparency && Math.min(...dimensions) <= 0.04 * Math.max(...dimensions)) {
      return "transparent_sheet";
    }
    if (kind === "solid") return "solid_fill";
    const decoration = target.decoration === true || target.isDecoration === true || dimensions.every((value) => value <= 1 + EPSILON2);
    return excludeDecorations && decoration ? "decoration" : "body";
  }
  function uniqueDensityRecords(records) {
    const seen = /* @__PURE__ */ new Set();
    return records.filter((record) => {
      if (!record.rect || !record.physicalDensity) return false;
      const key = `${record.texture.uuid}/${record.rect}/${record.physicalDensity}/${record.logicalDensity}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function bodyDensity(records, excludeDecorations) {
    return densityReference(uniqueDensityRecords(records.filter((record) => styleRole(record, excludeDecorations) === "body")), false);
  }
  function meshFaceRecords(reader) {
    const records = [];
    for (const mesh of globalThis.Mesh?.all ?? []) {
      for (const [key, face] of Object.entries(mesh.faces ?? {})) {
        const texture = faceTexture(face);
        const metrics = reader.metrics(texture);
        if (!metrics) continue;
        const points = (face.vertices ?? Object.keys(face.uv ?? {})).map((vertex) => face.uv?.[vertex]).filter((uv2) => Number.isFinite(uv2?.[0]) && Number.isFinite(uv2[1]));
        if (points.length < 2) continue;
        const u = points.map((point) => point[0]), v = points.map((point) => point[1]);
        const uv = [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)];
        const rect = continuousRect(uv, metrics.scale);
        if (rect) records.push({ cube: mesh, key, texture, metrics, uv, rect, mesh: true });
      }
    }
    return records;
  }
  function overlaps(a, b, padding = 0) {
    return a[0] < b[2] + padding && a[2] + padding > b[0] && a[1] < b[3] + padding && a[3] + padding > b[1];
  }
  function occupancyMask(width, height, rects, bitmap, metrics) {
    const stride = width + 1;
    const sums = new Int32Array(stride * (height + 1));
    const columns = new Int32Array(stride);
    const lastRow = new Int32Array(stride);
    for (const rect of rects) {
      const x = Math.max(0, rect[0]), y = Math.max(0, rect[1]);
      const right = Math.min(width, rect[2]), bottom = Math.min(height, rect[3]);
      if (x >= right || y >= bottom) continue;
      sums[y * stride + x]++;
      sums[y * stride + right]--;
      sums[bottom * stride + x]--;
      sums[bottom * stride + right]++;
    }
    const data = bitmap?.data;
    for (let y = 0; y <= height; y++) {
      let active3 = 0, total = 0;
      const row = y * stride;
      for (let x = 0; x <= width; x++) {
        const index = row + x;
        columns[x] += sums[index];
        sums[index] = y ? sums[index - stride] + lastRow[x] : 0;
        lastRow[x] = total;
        active3 += columns[x];
        if (x === width || y === height) continue;
        let painted = false;
        if (!active3 && data && x < metrics.width && y < metrics.height) {
          for (let frame = 0; frame < metrics.frames && !painted; frame++) {
            painted = Boolean(data[((y + frame * metrics.height) * metrics.width + x) * 4 + 3]);
          }
        }
        if (active3 || painted) total++;
      }
    }
    return (left, top, right, bottom) => {
      left = Math.max(0, left);
      top = Math.max(0, top);
      right = Math.min(width, right);
      bottom = Math.min(height, bottom);
      return sums[bottom * stride + right] - sums[top * stride + right] - sums[bottom * stride + left] + sums[top * stride + left];
    };
  }
  function placeFaces(requests, width, height, rects, bitmap, metrics, options) {
    const { padding, region } = options;
    const startX = region?.x ?? 0, startY = region?.y ?? 0;
    const endX = Math.min(width, region ? region.x + region.width : width);
    const endY = Math.min(height, region ? region.y + region.height : height);
    if (requests.some((request) => request.width > endX - startX || request.height > endY - startY)) return null;
    const countOccupied = occupancyMask(width, height, rects, bitmap, metrics);
    const placed = [];
    for (const request of requests) {
      let rect = null;
      for (let y = startY; !rect && y + request.height <= endY; y++) {
        for (let x = startX; x + request.width <= endX; ) {
          const candidate = [x, y, x + request.width, y + request.height];
          const [left, top, right, bottom] = [x - padding, y - padding, candidate[2] + padding, candidate[3] + padding];
          const collision = placed.find((item) => overlaps(candidate, item.rect, padding));
          if (collision) {
            x = collision.rect[2] + padding;
          } else if (countOccupied(left, top, right, bottom)) {
            let low = Math.max(0, left), high = Math.min(width, right) - 1;
            while (low < high) {
              const middle = Math.floor((low + high) / 2);
              if (countOccupied(left, top, middle + 1, bottom)) high = middle;
              else low = middle + 1;
            }
            x = low + padding + 1;
          } else {
            rect = candidate;
            break;
          }
        }
      }
      if (!rect) return null;
      placed.push({ request, rect });
    }
    return placed;
  }
  function hasLayers(texture) {
    return Boolean(texture.layers_enabled || texture.layers?.length);
  }
  function canWriteBitmap(metrics) {
    const { texture, frames } = metrics;
    return frames === 1 && !hasLayers(texture) && texture.mode !== "link" && texture.internal !== false && typeof texture.updateSource === "function";
  }
  function canGrowAtlas(metrics) {
    return canWriteBitmap(metrics) && (Format.per_texture_uv_size || globalThis.Texture?.all?.length === 1);
  }
  function findLayout(group, occupied, reader, options) {
    const { metrics, requests } = group;
    const bitmap = reader.bitmap(metrics);
    if (options.preserveExistingPixels && !bitmap) {
      return failure("BITMAP_UNREADABLE", "\u65E0\u6CD5\u8BFB\u53D6\u76EE\u6807\u8D34\u56FE\uFF0C\u65E0\u6CD5\u786E\u8BA4\u7A7A\u95F2\u533A\u57DF\u6CA1\u6709\u672A\u5206\u914D\u7684\u7ED8\u753B\u3002", metrics);
    }
    if (options.copyPixels && !canWriteBitmap(metrics)) {
      return failure("BITMAP_READ_ONLY", "\u76EE\u6807\u8D34\u56FE\u4E3A\u5916\u94FE\u3001\u52A8\u753B\u3001\u56FE\u5C42\u8D34\u56FE\u6216\u65E0\u6CD5\u66F4\u65B0\u4F4D\u56FE\uFF0C\u8BF7\u6539\u7528 UV \u5171\u4EAB\u6216\u5173\u95ED\u50CF\u7D20\u590D\u5236\u3002", metrics);
    }
    if (hasLayers(metrics.texture)) {
      return failure("LAYERED_ATLAS_OCCUPANCY_UNKNOWN", "\u5408\u6210\u56FE\u65E0\u6CD5\u8BC1\u660E\u9690\u85CF\u56FE\u5C42\u7684\u533A\u57DF\u4E3A\u7A7A\uFF0C\u8BF7\u4F7F\u7528 UV \u5171\u4EAB\u3002", metrics);
    }
    if (options.copyPixels && !bitmap) return failure("BITMAP_UNREADABLE", "\u65E0\u6CD5\u8BFB\u53D6\u76EE\u6807\u8D34\u56FE\u3002", metrics);
    const { width, height } = metrics;
    const fits = (w2, h2) => placeFaces(requests, w2, h2, occupied, options.preserveExistingPixels ? bitmap : null, metrics, options);
    let placements = fits(width, height);
    let w = width, h = height;
    if (!placements && options.allowAtlasGrowth && bitmap && canGrowAtlas(metrics) && width <= MAX_GROWN_SIZE && height <= MAX_GROWN_SIZE) {
      const sizes = [];
      for (let nextW = width; nextW <= MAX_GROWN_SIZE; nextW *= 2) {
        for (let nextH = height; nextH <= MAX_GROWN_SIZE; nextH *= 2) {
          if (nextW !== width || nextH !== height) sizes.push([nextW, nextH]);
        }
      }
      sizes.sort((a, b) => a[0] * a[1] - b[0] * b[1]);
      for (const [newWidth, newHeight] of sizes) {
        placements = fits(newWidth, newHeight);
        if (placements) {
          [w, h] = [newWidth, newHeight];
          break;
        }
      }
    }
    if (!placements) {
      return failure("UV_NO_SPACE", "\u65E0\u6CD5\u5728\u6307\u5B9A\u533A\u57DF\u5185\u4E3A\u5168\u90E8\u9762\u627E\u5230\u72EC\u7ACB UV \u7A7A\u95F4\u3002", metrics, {
        padding: options.padding,
        region: options.region ?? null,
        allowAtlasGrowth: options.allowAtlasGrowth,
        growthSupported: canGrowAtlas(metrics),
        maxGrownSize: MAX_GROWN_SIZE,
        required: requests.map((request) => ({ cubeId: request.cube.uuid, face: request.face, pixels: [request.width, request.height] }))
      });
    }
    return { ok: true, metrics, bitmap, placements, width: w, height: h, grown: w !== width || h !== height };
  }
  function failure(code, error, metrics, details = {}) {
    return { ok: false, code, error, ...metrics ? { textureId: metrics.texture.uuid, atlasSize: [metrics.width, metrics.height] } : {}, ...details };
  }
  function copyPlacementPixels(context2, { rect, request }) {
    const { source, sourceBitmap } = request;
    const [left, top, right, bottom] = source.rect;
    const width = rect[2] - rect[0], height = rect[3] - rect[1];
    const pixels = context2.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      const v = Math.floor(top + (y + 0.5) * (bottom - top) / height);
      for (let x = 0; x < width; x++) {
        const u = Math.floor(left + (x + 0.5) * (right - left) / width);
        const from = (v * source.metrics.width + u) * 4;
        const to = (y * width + x) * 4;
        for (let channel = 0; channel < 4; channel++) pixels.data[to + channel] = sourceBitmap.data[from + channel];
      }
    }
    context2.putImageData(pixels, rect[0], rect[1]);
  }
  function samePixel(a, i, b, j) {
    return a[i] === b[j] && a[i + 1] === b[j + 1] && a[i + 2] === b[j + 2] && a[i + 3] === b[j + 3];
  }
  function verifyStagedPixels(layout, staged, copyPixels) {
    const { metrics, width, height, placements } = layout;
    const original = layout.bitmap.data;
    const output = staged.data;
    let changedPixels = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const outputIndex = (y * width + x) * 4;
        const existed = x < metrics.width && y < metrics.height;
        const same = existed ? samePixel(original, (y * metrics.width + x) * 4, output, outputIndex) : !output[outputIndex] && !output[outputIndex + 1] && !output[outputIndex + 2] && !output[outputIndex + 3];
        if (same) continue;
        if (!copyPixels || !placements.some(({ rect: [left, top, right, bottom] }) => x >= left && x < right && y >= top && y < bottom)) {
          throw modelError("UNAUTHORIZED_PIXEL_CHANGE", `UV \u8BA1\u5212\u6539\u53D8\u4E86\u5206\u914D\u533A\u57DF\u5916\u7684\u50CF\u7D20 (${x}, ${y})\u3002`);
        }
        changedPixels++;
      }
    }
    return { changedPixels, outsideAllocatedRegions: 0, checkedPixels: width * height };
  }
  function stageBitmap(layout, copyPixels) {
    if (!copyPixels && !layout.grown) return null;
    const canvas = makeCanvas(layout.width, layout.height);
    const context2 = canvas.getContext("2d");
    if (!context2) throw new Error("\u65E0\u6CD5\u521B\u5EFA\u8D34\u56FE\u7F16\u8F91\u753B\u5E03\u3002");
    context2.putImageData(layout.bitmap, 0, 0);
    if (copyPixels) layout.placements.forEach((placement) => copyPlacementPixels(context2, placement));
    const pixelDiff = verifyStagedPixels(layout, context2.getImageData(0, 0, layout.width, layout.height), copyPixels);
    const source = canvas.toDataURL("image/png");
    if (!source.startsWith("data:image/png;base64,")) throw new Error("\u65E0\u6CD5\u5BFC\u51FA\u66F4\u65B0\u540E\u7684 PNG\u3002");
    return { canvas, source, layout, pixelDiff };
  }
  function verifyBitmapBase({ metrics, bitmap }) {
    const current = textureMetrics(metrics.texture);
    if (!current || !canWriteBitmap(current) || current.source !== metrics.source || current.width !== metrics.width || current.height !== metrics.height || current.uvWidth !== metrics.uvWidth || current.uvHeight !== metrics.uvHeight) {
      throw modelError("UV_PLAN_CONFLICT", "\u8D34\u56FE\u6216\u56FE\u5C42\u72B6\u6001\u5728 UV \u89C4\u5212\u540E\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u89C4\u5212\u3002");
    }
    const data = createUvReader().bitmap(current)?.data;
    if (!data || data.length !== bitmap.data.length) throw modelError("UV_PLAN_CONFLICT", "\u65E0\u6CD5\u6838\u5BF9 UV \u89C4\u5212\u4F7F\u7528\u7684\u8D34\u56FE\u3002");
    for (let i = 0; i < data.length; i++) {
      if (data[i] !== bitmap.data[i]) throw modelError("UV_PLAN_CONFLICT", "\u8D34\u56FE\u50CF\u7D20\u5728 UV \u89C4\u5212\u540E\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u89C4\u5212\u3002");
    }
  }
  function updateBitmap(update2) {
    const { layout, source } = update2;
    const { texture, scale } = layout.metrics;
    if (layout.grown) {
      const uvWidth = layout.width / scale[0], uvHeight = layout.height / scale[1];
      if (Format.per_texture_uv_size) {
        texture.uv_width = uvWidth;
        texture.uv_height = uvHeight;
        texture.flags?.delete?.("update_uv_size_from_resolution");
      } else {
        Project.texture_width = uvWidth;
        Project.texture_height = uvHeight;
      }
      if (Project.box_uv && Format.single_texture) texture.keep_size = true;
    }
    texture.saved = false;
    texture.updateSource(source);
    pendingImages.set(texture, update2);
    texture.img?.addEventListener?.("load", () => {
      if (pendingImages.get(texture) === update2) pendingImages.delete(texture);
    }, { once: true });
  }
  function uvFromPlacement({ request, rect }, scale) {
    const uv = rect.map((value, index) => value / scale[index % 2]);
    if (request.source.uv[0] > request.source.uv[2]) [uv[0], uv[2]] = [uv[2], uv[0]];
    if (request.source.uv[1] > request.source.uv[3]) [uv[1], uv[3]] = [uv[3], uv[1]];
    return uv;
  }
  function serializeTexture(metrics, size = [metrics.width, metrics.height]) {
    const { texture, scale, frames } = metrics;
    return {
      textureId: texture.uuid,
      name: texture.name,
      logicalSize: size.map((value, index) => value / scale[index]),
      pixelSize: [size[0], size[1] * frames],
      frameSize: size,
      frames,
      pixelsPerLogicalUV: [...scale],
      quantizationStep: scale.map((value) => 1 / value)
    };
  }
  function faceId(record) {
    return { cubeId: record.cube.uuid, name: record.cube.name, face: record.key, textureId: record.texture?.uuid ?? null };
  }
  function writeReport(write) {
    const size = write.uv ? [Math.abs(write.uv[2] - write.uv[0]), Math.abs(write.uv[3] - write.uv[1])] : null;
    const pixels = size?.map((value, axis) => value * write.metrics.scale[axis]);
    if (write.rotation % 180) pixels?.reverse();
    const dimensions = cubeDimensions(write.cube);
    return {
      cubeId: write.cube.uuid,
      face: write.face,
      reference: faceId(write.source),
      textureId: write.texture.uuid,
      uv: [...write.uv],
      rotation: write.rotation,
      pixelSize: pixels?.map(snap),
      pixelsPerUnit: pixels?.map((value, index) => {
        const extent2 = dimensions[FACE_AXES[write.face][index]];
        return positive(extent2) ? value / extent2 : null;
      }),
      ...write.densityBasis ? { densityBasis: write.densityBasis, copiedPixels: Boolean(write.sourceBitmap) } : {},
      ...write.style ? { style: write.style } : {}
    };
  }
  function prepareFaceUvInheritance(args) {
    const { uvPolicy, region, excludeDecorations = true } = args;
    const profile = uvPolicy?.profile;
    if (uvPolicy && (uvPolicy.mode !== "inherit_author_style" || profile && profile.schemaVersion !== STYLE_VERSION || uvPolicy.role !== void 0 && !STYLE_ROLES.includes(uvPolicy.role))) {
      return failure("INVALID_UV_STYLE_POLICY", "UV \u98CE\u683C\u7B56\u7565\u7684\u7C7B\u578B\u3001\u89D2\u8272\u6216\u914D\u7F6E\u7248\u672C\u65E0\u6548\u3002");
    }
    const layout = args.layout ?? (uvPolicy && uvPolicy.independent !== false ? "independent" : "share");
    const padding = args.padding ?? profile?.padding ?? 1;
    const copyPixels = uvPolicy?.copyPixels ?? args.copyPixels ?? true;
    const allowAtlasGrowth = (uvPolicy ? uvPolicy.allowGrowth : args.allowAtlasGrowth) === true;
    const preserveExistingPixels = Boolean(uvPolicy) || args.preserveExistingPixels !== false || copyPixels || allowAtlasGrowth;
    const options = { padding, copyPixels, allowAtlasGrowth, preserveExistingPixels, region };
    if (!["share", "mirror", "independent"].includes(layout) || !Number.isSafeInteger(padding) || padding < 0 || region && (!["x", "y", "width", "height"].every((key) => Number.isSafeInteger(region[key])) || region.x < 0 || region.y < 0 || region.width < 1 || region.height < 1 || !Number.isSafeInteger(region.x + region.width) || !Number.isSafeInteger(region.y + region.height))) {
      return failure("INVALID_UV_OPTIONS", "UV \u6A21\u5F0F\u3001\u7269\u7406\u50CF\u7D20\u8FB9\u8DDD\u6216\u5206\u914D\u533A\u57DF\u65E0\u6548\u3002");
    }
    const policyReference = resolveUvStyleReference(uvPolicy);
    const specs = (args.faces ?? [args]).map((spec) => ({ ...spec, referenceCube: policyReference ?? spec.referenceCube }));
    if (!specs.length) return failure("NO_UV_FACES", "\u6CA1\u6709\u53EF\u5904\u7406\u7684\u76EE\u6807\u9762\u3002");
    const reader = createUvReader({ classifyTransparency: Boolean(uvPolicy) });
    const live = new Set(projectCubes());
    const sources = /* @__PURE__ */ new Map();
    const boxes = /* @__PURE__ */ new Map();
    const targets = /* @__PURE__ */ new Map();
    const prospectiveParents = /* @__PURE__ */ new Map();
    const groups = /* @__PURE__ */ new Map();
    const writes = [];
    const state = checkProject(args);
    const project4 = Project;
    const previousPlan = appliedPlans.get(project4);
    const referenceCubes = [.../* @__PURE__ */ new Set([...args.referenceCubes ?? [], ...specs.map((spec) => spec.referenceCube).filter(Boolean)])];
    for (const cube of referenceCubes) {
      sources.set(cube, cubeFaceRecords([cube], reader, layout === "independent" || Boolean(uvPolicy)));
    }
    const referenceRecords = [...sources.values()].flat();
    const validSources = (records) => records.filter(usableUvRegion);
    for (const [cube, records] of sources) sources.set(cube, validSources(records));
    const references2 = validSources(referenceRecords);
    const allMatchingDensities = /* @__PURE__ */ new Map();
    const summarizeDensity = uvPolicy ? (records) => bodyDensity(records, excludeDecorations) : (records) => densityReference(records, excludeDecorations);
    let baseline = null;
    if (layout === "independent") {
      baseline = summarizeDensity(references2).physical;
      if (!baseline.every(positive) && !(uvPolicy && profile?.mainDensity?.every(positive))) {
        const excluded = /* @__PURE__ */ new Set([...referenceCubes, ...specs.map((spec) => spec.cube)]);
        const contextual = summarizeDensity(cubeFaceRecords([...live].filter((cube) => !excluded.has(cube)), reader)).physical;
        baseline = baseline.map((value, axis) => value ?? contextual[axis]);
      }
    }
    for (const spec of specs) {
      const { cube, face, referenceCube, referenceFace = face, pixelsPerUnit, parent } = spec;
      if (!FACE_KEYS.includes(face) || !cube?.faces?.[face]) return failure("INVALID_TARGET_FACE", "\u76EE\u6807\u65B9\u5757\u6216\u9762\u4E0D\u5B58\u5728\u3002");
      if (cube.locked) return failure("TARGET_LOCKED", `\u76EE\u6807\u65B9\u5757 ${cube.name} \u5DF2\u9501\u5B9A\u3002`);
      if (Format.box_uv && !Format.optional_box_uv) return failure("PER_FACE_UV_UNSUPPORTED", "\u5F53\u524D\u683C\u5F0F\u53EA\u652F\u6301\u76D2\u5F0F UV\u3002");
      if (targets.get(cube)?.has(face)) return failure("DUPLICATE_TARGET_FACE", "\u540C\u4E00\u65B9\u5757\u9762\u5728\u4E00\u4EFD UV \u8BA1\u5212\u4E2D\u51FA\u73B0\u591A\u6B21\u3002");
      if (!targets.has(cube)) targets.set(cube, /* @__PURE__ */ new Set());
      targets.get(cube).add(face);
      if (parent !== void 0) prospectiveParents.set(cube, parent);
      if (cube.box_uv && !boxes.has(cube)) boxes.set(cube, boxFaceUvs(cube));
      const candidates = referenceCube ? sources.get(referenceCube) : references2;
      const preferredRole = uvPolicy?.role ?? spec.uvRole ?? cube.uvStyleRole;
      const available = uvPolicy && preferredRole === "solid_fill" ? candidates.filter((record) => record.sample?.kind === "solid") : candidates;
      const matching = available.filter((record) => record.key === referenceFace);
      const fallbackFace = !referenceCube || uvPolicy && spec.referenceFace === void 0;
      const source = matching[0] ?? (fallbackFace ? available[0] : null);
      if (!source) return failure(
        "INVALID_REFERENCE_FACE",
        `\u627E\u4E0D\u5230\u53EF\u7528\u7684\u53C2\u8003\u9762 ${referenceFace}\u3002`,
        null,
        { cubeId: cube.uuid, face, referenceCubeId: referenceCube?.uuid ?? null, role: preferredRole }
      );
      const role = uvPolicy ? preferredRole ?? styleRole(source, excludeDecorations, cube) : null;
      const style = uvPolicy ? { profileId: profile?.profileId ?? null, role, sample: source.sample?.kind ?? "unknown" } : void 0;
      const fixedTexture = forcedTexture(cube, parent);
      if (layout !== "independent") {
        if (fixedTexture && fixedTexture !== source.texture) {
          return failure("SHARED_TEXTURE_MISMATCH", "\u76EE\u6807\u65B9\u5757\u7ED1\u5B9A\u7684\u8D34\u56FE\u4E0E\u53C2\u8003\u9762\u4E0D\u540C\uFF0C\u65E0\u6CD5\u76F4\u63A5\u5171\u4EAB UV\u3002", source.metrics);
        }
        const uv = [...source.uv];
        if (layout === "mirror") {
          const axis = source.turned ? 1 : 0;
          [uv[axis], uv[axis + 2]] = [uv[axis + 2], uv[axis]];
        }
        writes.push({ cube, face, source, texture: source.texture, metrics: source.metrics, uv, rotation: source.rotation, style });
        continue;
      }
      const texture = fixedTexture ?? faceTexture(cube.faces[face]) ?? source.texture;
      const metrics = reader.metrics(texture);
      if (!metrics) return failure("INVALID_TEXTURE", "\u76EE\u6807\u8D34\u56FE\u672A\u52A0\u8F7D\u6216\u5206\u8FA8\u7387\u65E0\u6548\u3002");
      const dimensions = cubeDimensions(cube);
      const geometry2 = FACE_AXES[face].map((axis) => dimensions[axis]);
      if (!geometry2.every(positive)) return failure("DEGENERATE_TARGET_FACE", "\u76EE\u6807\u9762\u7684\u51E0\u4F55\u5C3A\u5BF8\u4E3A\u96F6\u6216\u65E0\u6548\u3002");
      const override = typeof pixelsPerUnit === "number" ? [pixelsPerUnit, pixelsPerUnit] : pixelsPerUnit;
      if (pixelsPerUnit !== void 0 && (!Array.isArray(override) || override.length !== 2 || !override.every(positive))) {
        return failure("INVALID_UV_DENSITY", "\u9010\u9762\u7269\u7406\u50CF\u7D20\u5BC6\u5EA6\u5FC5\u987B\u662F\u6B63\u6570\u6216\u4E00\u5BF9\u6A2A\u7EB5\u6B63\u6570\u3002");
      }
      const forDensity = uvPolicy ? [source, ...matching].filter((record) => styleRole(record, excludeDecorations) === role || record === source && preferredRole && role !== "body") : matching;
      const densityKey = `${referenceFace}/${role ?? ""}`;
      const measureMatching = () => (uvPolicy ? densityReference(uniqueDensityRecords(forDensity), false) : summarizeDensity(matching)).physical;
      if (!referenceCube && !allMatchingDensities.has(densityKey)) allMatchingDensities.set(densityKey, measureMatching());
      const matchingDensity = referenceCube ? measureMatching() : allMatchingDensities.get(densityKey);
      const defaultDensity = source.turned ? [...metrics.scale].reverse() : metrics.scale;
      const roleProfile = profile?.roleDensities?.[role];
      const roleFaceDensity = roleProfile?.byFace?.[source.key];
      const choices = [
        ["explicit", override],
        ["profile_role_face", roleFaceDensity],
        ["profile_role", roleProfile?.density],
        ["matching_face", matchingDensity],
        ["profile_body", profile?.mainDensity],
        ["reference_median", baseline],
        ["texture_scale", defaultDensity]
      ];
      const sizes = geometry2.map((extent2, axis) => {
        if (!override && role === "solid_fill") return { pixels: Math.max(1, Math.round(source.physicalSize?.[axis] ?? 1)), basis: "solid_sample" };
        const [basis, values] = choices.find(([, values2]) => positive(values2?.[axis]));
        return { pixels: Math.max(1, Math.round(extent2 * values[axis])), basis };
      });
      const densityBasis = sizes.map((value) => value.basis);
      const size = sizes.map((value) => value.pixels);
      if (style && ["decoration", "pattern_overlay", "trim", "hair_tip", "eye_highlight"].includes(role)) {
        const body = geometry2.map((_, axis) => profile?.mainDensity?.[axis] ?? baseline[axis]);
        style.bodyDensityRatio = size.map((pixels, axis) => positive(body[axis]) ? pixels / Math.max(1, Math.round(geometry2[axis] * body[axis])) : null);
        style.highDensityException = style.bodyDensityRatio.some((ratio) => ratio > 1.5);
      }
      const [width, height] = source.turned ? [...size].reverse() : size;
      if (![width, height].every(Number.isSafeInteger)) return failure("INVALID_UV_SIZE", "\u6362\u7B97\u540E\u7684\u76EE\u6807\u50CF\u7D20\u5C3A\u5BF8\u8D85\u51FA\u53EF\u5206\u914D\u8303\u56F4\u3002", metrics);
      const sourceBitmap = copyPixels ? reader.bitmap(source.metrics) : null;
      if (copyPixels && (!sourceBitmap || source.metrics.frames !== 1)) {
        return failure("REFERENCE_BITMAP_UNAVAILABLE", "\u65E0\u6CD5\u590D\u5236\u53C2\u8003\u9762\u7684\u8D34\u56FE\u50CF\u7D20\u3002", source.metrics);
      }
      if (!groups.has(texture)) groups.set(texture, { metrics, requests: [] });
      groups.get(texture).requests.push({ cube, face, source, sourceBitmap, texture, metrics, rotation: source.rotation, width, height, densityBasis, style });
    }
    const textureReports = [];
    const bitmapUpdates = [];
    if (groups.size) {
      const otherFaces = [...cubeFaceRecords([...live], reader, false), ...meshFaceRecords(reader)];
      const occupancy = new Map([...groups.keys()].map((texture) => [texture, []]));
      for (const record of otherFaces) {
        if (record.rect) occupancy.get(record.texture)?.push(pixelBounds(record.rect));
      }
      for (const [cube, keys] of targets) {
        if (live.has(cube)) continue;
        const fixedTexture = forcedTexture(cube, prospectiveParents.get(cube));
        for (const [key, face] of Object.entries(cube.faces)) {
          if (keys.has(key) || face.texture === null) continue;
          const texture = fixedTexture ?? faceTexture(face);
          const occupied = occupancy.get(texture);
          if (!occupied) continue;
          const rect = continuousRect(boxes.get(cube)?.[key] ?? face.uv, groups.get(texture).metrics.scale);
          if (rect) occupied.push(pixelBounds(rect));
        }
      }
      for (const [texture, group] of groups) {
        group.requests.sort((a, b) => b.width * b.height - a.width * a.height || Math.max(b.width, b.height) - Math.max(a.width, a.height));
        const result = findLayout(group, occupancy.get(texture), reader, options);
        if (!result.ok) return result;
        let pixelDiff;
        try {
          const update2 = stageBitmap(result, copyPixels);
          if (update2) {
            bitmapUpdates.push(update2);
            pixelDiff = update2.pixelDiff;
          }
        } catch (error) {
          return failure(error.code ?? "BITMAP_PREPARE_FAILED", error.message, group.metrics);
        }
        for (const placement of result.placements) {
          writes.push({ ...placement.request, uv: uvFromPlacement(placement, group.metrics.scale) });
        }
        textureReports.push({
          ...serializeTexture(group.metrics, [result.width, result.height]),
          originalFrameSize: [group.metrics.width, group.metrics.height],
          grown: result.grown,
          ...pixelDiff && { pixelDiff }
        });
      }
    }
    if (layout !== "independent") {
      for (const metrics of new Set(writes.map((write) => write.metrics))) textureReports.push(serializeTexture(metrics));
    }
    const textures = bitmapUpdates.map((update2) => update2.layout.metrics.texture);
    const uv_mode = !Format.per_texture_uv_size && bitmapUpdates.some((update2) => update2.layout.grown);
    const elements = [...targets.keys()].filter((cube) => live.has(cube));
    const preview2 = {
      ok: true,
      layout,
      faces: writes.map(writeReport),
      textures: textureReports,
      bitmap: textures.length > 0,
      uv_mode,
      ...uvPolicy ? { uvStyle: { profileId: profile?.profileId ?? null, padding, source: "observed_uv", authorReviewed: false } } : {}
    };
    return {
      ok: true,
      elements,
      textures,
      bitmap: textures.length > 0,
      uv_mode,
      preview: preview2,
      apply(tx) {
        if (Project !== project4) throw modelError("PROJECT_CHANGED", "UV \u89C4\u5212\u540E\u5207\u6362\u4E86\u5F53\u524D\u5DE5\u7A0B\u3002");
        checkProject({ projectId: state.projectId, expectedRevision: state.revision });
        const active3 = new Set(projectCubes());
        if (writes.some((write) => !active3.has(write.cube))) throw modelError("UV_TARGET_NOT_INITIALIZED", "\u5199\u5165 UV \u524D\u5FC5\u987B\u5148\u5728\u4E8B\u52A1\u4E2D\u521D\u59CB\u5316\u76EE\u6807\u65B9\u5757\u3002");
        const changedAtlas = writes.some((write) => {
          const fixed = forcedTexture(write.cube);
          return fixed && fixed !== write.texture;
        });
        if (changedAtlas) throw modelError("UV_PLAN_CONFLICT", "\u76EE\u6807\u65B9\u5757\u7684\u7236\u9AA8\u9ABC\u4F7F\u7528\u53E6\u4E00\u5F20\u8D34\u56FE\uFF0C\u8BF7\u6307\u5B9A\u76EE\u6807\u7236\u9AA8\u9ABC\u540E\u91CD\u65B0\u89C4\u5212\u3002");
        if (previousPlan !== appliedPlans.get(project4)) {
          const next = prepareFaceUvInheritance(args);
          if (!next.ok) throw modelError(next.code, next.error, next);
          if (next.uv_mode && !uv_mode || next.textures.some((texture) => !textures.includes(texture))) {
            throw modelError("UV_PLAN_CONFLICT", "\u56FE\u96C6\u91CD\u7B97\u6269\u5927\u4E86\u64A4\u9500\u8303\u56F4\uFF0C\u8BF7\u91CD\u65B0\u89C4\u5212\u672C\u6279 UV\u3002");
          }
          return next.apply(tx);
        }
        for (const { layout: layout2 } of bitmapUpdates) verifyBitmapBase(layout2);
        for (const update2 of bitmapUpdates) updateBitmap(update2);
        for (const [cube, uvs] of boxes) {
          if (!cube.box_uv) continue;
          cube.box_uv = false;
          for (const [key, uv] of Object.entries(uvs)) {
            const face = cube.faces[key];
            if (face && face.texture !== null) face.uv = [...uv];
          }
        }
        for (const write of writes) {
          const face = write.cube.faces[write.face];
          face.uv = [...write.uv];
          face.rotation = write.rotation;
          face.texture = write.texture.uuid;
          if (faceTexture(face) !== write.texture) throw modelError("UV_TEXTURE_BINDING_CHANGED", "\u76EE\u6807\u9762\u7684\u5B9E\u9645\u8D34\u56FE\u7ED1\u5B9A\u4E0E UV \u8BA1\u5212\u4E0D\u7B26\u3002");
          write.cube.autouv = 0;
        }
        for (const cube of targets.keys()) {
          cube.preview_controller?.updateFaces?.(cube);
          cube.preview_controller?.updateUV?.(cube);
        }
        if (bitmapUpdates.some((update2) => update2.layout.grown)) globalThis.Canvas?.updateAllUVs?.();
        globalThis.Canvas?.updatePixelGrid?.();
        globalThis.UVEditor?.loadData?.();
        appliedPlans.set(project4, {});
        return { ...preview2, applied: true };
      }
    };
  }
  function prepareUvAssignment(args = {}) {
    checkProject(args);
    if (args.mode !== void 0 && args.mode !== "per_face" || args.densityMode !== void 0 && args.densityMode !== "inherit") {
      return failure("INVALID_UV_OPTIONS", "\u5206\u914D\u652F\u6301 per_face \u6A21\u5F0F\u548C inherit \u5BC6\u5EA6\u3002");
    }
    const targets = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: args.all === true });
    if (!targets.length) return failure("NO_UV_TARGETS", "\u6CA1\u6709\u627E\u5230\u76EE\u6807\u65B9\u5757\u3002");
    const selected = new Set(targets);
    const referenceCubes = args.uvPolicy?.reference ? [resolveUvStyleReference(args.uvPolicy)] : args.reference ? resolveCubes([args.reference]) : projectCubes().filter((cube) => !selected.has(cube));
    if (!referenceCubes.length && !args.reference) referenceCubes.push(...targets);
    if (!referenceCubes.length) return failure("NO_UV_REFERENCE", "\u6CA1\u6709\u627E\u5230\u7528\u4E8E\u7EE7\u627F\u7684\u53C2\u8003\u65B9\u5757\u3002");
    const faces = targets.flatMap((cube) => {
      const dimensions = cubeDimensions(cube);
      return (args.faces ?? FACE_KEYS).filter((key) => cube.faces?.[key] && cube.faces[key].texture !== null && FACE_AXES[key]?.every((axis) => positive(dimensions[axis]))).map((face) => ({ cube, face }));
    });
    const layout = args.mirror ? "mirror" : (args.uvPolicy?.independent ?? args.independent) === false ? "share" : "independent";
    return prepareFaceUvInheritance({ ...args, faces, referenceCubes, layout });
  }
  function targetQuery(args) {
    const cubes = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: args.all === true });
    return cubes.length || args.targets?.length ? cubes : projectCubes();
  }
  function reportDensity(baseline, args) {
    return {
      sampleCount: baseline.sampleCount,
      ...args.includeLogicalUV !== false ? { logicalUvPerUnit: baseline.logical, logicalDistribution: baseline.axes.map((axis) => axis.logical) } : {},
      ...args.includePhysicalPixels !== false ? { physicalPixelsPerUnit: baseline.physical, physicalDistribution: baseline.axes.map((axis) => axis.physical) } : {}
    };
  }
  function projectUvSize() {
    return [Project.texture_width, Project.texture_height];
  }
  function densityRatios(record, baseline) {
    if (!record.physicalSize) return [null, null];
    return baseline.physical.map((density, axis) => {
      if (!positive(density)) return null;
      const expected = record.geometry[axis] * density;
      const pixels = record.physicalSize[axis];
      if (pixels <= 1 + EPSILON2 && expected <= 1 + EPSILON2) return 1;
      return pixels / Math.max(1, Math.round(expected));
    });
  }
  function rectGroups(records) {
    const atlases = /* @__PURE__ */ new Map();
    for (const record of records) {
      if (!record.rect) continue;
      if (!atlases.has(record.texture)) atlases.set(record.texture, /* @__PURE__ */ new Map());
      const byRect = atlases.get(record.texture);
      const key = record.rect.map((value) => value.toPrecision(12)).join(",");
      if (!byRect.has(key)) byRect.set(key, { rect: record.rect, entries: [] });
      byRect.get(key).entries.push(record);
    }
    return atlases;
  }
  function uvBounds(record) {
    const { rect, metrics } = record;
    return rect.map((value, index) => value / metrics.scale[index % 2]);
  }
  function sharedReport({ entries: entries2 }) {
    const sample2 = entries2[0];
    const orientations = new Set(entries2.map((record) => `${record.rotation}/${record.uv[0] > record.uv[2]}/${record.uv[1] > record.uv[3]}`));
    return {
      textureId: sample2.texture.uuid,
      uv: uvBounds(sample2),
      count: entries2.length,
      sample: sample2.sample?.kind ?? "unknown",
      orientations: orientations.size,
      faces: entries2.slice(0, 10).map(faceId)
    };
  }
  function describeFace(record, args) {
    return {
      ...faceId(record),
      uv: record.uv,
      geometrySize: record.geometry,
      rotation: record.rotation,
      mirrored: validUv(record.uv) ? [record.uv[0] > record.uv[2], record.uv[1] > record.uv[3]] : null,
      uvMode: record.cube.box_uv ? "box" : "per_face",
      sample: record.sample?.kind ?? "unknown",
      ...record.sample?.color ? { color: record.sample.color } : {},
      ...args.includeLogicalUV !== false ? { logicalUvPerUnit: record.logicalDensity ?? null } : {},
      ...args.includePhysicalPixels !== false ? { physicalPixelsPerUnit: record.physicalDensity ?? null } : {}
    };
  }
  function analyzeUvDensity(args = {}) {
    const state = checkProject(args);
    const reader = createUvReader();
    const cubes = targetQuery(args);
    const records = cubeFaceRecords(cubes, reader);
    const baseline = densityReference(records, args.excludeDecorations);
    const limit2 = args.limit ?? 50;
    const offset = args.offset ?? 0;
    const tolerance = args.densityTolerance ?? 2;
    const groups = /* @__PURE__ */ new Map();
    for (const record of records) {
      const parent = record.cube.parent;
      const key = parent?.uuid ?? null;
      if (!groups.has(key)) groups.set(key, { id: key, name: parent?.name ?? null, records: [] });
      groups.get(key).records.push(record);
    }
    const textures = [...new Set(records.map((record) => record.metrics).filter(Boolean))].map((metrics) => serializeTexture(metrics));
    const deviations = records.filter((record) => record.sample?.kind === "pattern").map((record) => ({ record, ratios: densityRatios(record, baseline) }));
    const highDensity = deviations.filter(({ ratios }) => ratios.some((ratio) => ratio > tolerance));
    const mixedDensity = deviations.filter(({ ratios }) => ratios.some((ratio) => ratio !== null && (ratio < 1 / tolerance || ratio > tolerance)));
    const shared = [...rectGroups(records).values()].flatMap((groups2) => [...groups2.values()].filter((group) => group.entries.length > 1));
    const samples = { pattern: 0, solid: 0, blank: 0, unknown: 0 };
    for (const record of records) samples[record.sample?.kind ?? "unknown"]++;
    const region = ({ record, ratios }) => ({ ...describeFace(record, args), ratios });
    return {
      ok: true,
      ...state,
      logicalResolution: projectUvSize(),
      textures,
      cubes: cubes.length,
      totalFaces: records.length,
      density: reportDensity(baseline, args),
      samples,
      minimumPhysicalPixels: 1,
      ...args.groupByBone !== false ? { byBone: [...groups.values()].slice(offset, offset + limit2).map((group) => ({
        boneId: group.id,
        name: group.name,
        faces: group.records.length,
        ...reportDensity(densityReference(group.records, args.excludeDecorations), args)
      })), totalBones: groups.size } : {},
      highDensityRegions: highDensity.slice(offset, offset + limit2).map(region),
      totalHighDensityRegions: highDensity.length,
      suspectedMixedDensity: mixedDensity.slice(offset, offset + limit2).map(region),
      totalSuspectedMixedDensity: mixedDensity.length,
      sharedUV: shared.slice(offset, offset + limit2).map(sharedReport),
      totalSharedUV: shared.length,
      ...args.includeFaces ? { faces: records.slice(offset, offset + limit2).map((record) => describeFace(record, args)) } : {}
    };
  }
  function rankedCounts(values, limit2) {
    const counts = /* @__PURE__ */ new Map();
    for (const value of values) {
      const key = JSON.stringify(value);
      if (!counts.has(key)) counts.set(key, { value, count: 0 });
      counts.get(key).count++;
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || (typeof a.value === "number" && typeof b.value === "number" ? a.value - b.value : JSON.stringify(a.value).localeCompare(JSON.stringify(b.value)))).slice(0, limit2);
  }
  function atlasSpacing(groups) {
    const nearest = /* @__PURE__ */ new Map();
    const overlapping = /* @__PURE__ */ new Set();
    for (let axis = 0; axis < 2; axis++) {
      const cross = 1 - axis;
      const ordered = [...groups].sort((a, b) => a.rect[axis] - b.rect[axis]);
      for (const [index, a] of ordered.entries()) {
        for (let j = index + 1; j < ordered.length; j++) {
          const b = ordered[j];
          const gap = b.rect[axis] - a.rect[axis + 2];
          if (gap > MAX_STYLE_GAP) break;
          if (a.rect[cross] >= b.rect[cross + 2] || b.rect[cross] >= a.rect[cross + 2]) continue;
          if (gap < 0) {
            overlapping.add(a);
            overlapping.add(b);
            continue;
          }
          nearest.set(a, Math.min(gap, nearest.get(a) ?? Infinity));
          nearest.set(b, Math.min(gap, nearest.get(b) ?? Infinity));
        }
      }
    }
    return { spacing: [...nearest.values()].map(snap), overlapping };
  }
  function alignedGrid(groups, axis) {
    const values = groups.flatMap(({ rect }) => [rect[axis], rect[axis + 2]]);
    if (!values.length || values.some((value) => !Number.isSafeInteger(value))) return null;
    return values.reduce((divisor, value) => {
      while (value) [divisor, value] = [value, divisor % value];
      return divisor;
    }, 0) || null;
  }
  function sampledColors(atlases, reader, limit2) {
    const buckets = /* @__PURE__ */ new Map();
    let pixels = 0;
    for (const [texture, groups] of atlases) {
      const metrics = reader.metrics(texture);
      const bitmap = reader.bitmap(metrics);
      if (!bitmap) continue;
      const { width, height, frames } = metrics;
      const sampled = new Uint8Array(width * height);
      const rgba = bitmap.data;
      for (const { rect } of groups.values()) {
        const [left, top, right, bottom] = pixelBounds(rect);
        for (let y = top; y < bottom; y++) {
          for (let x = left; x < right; x++) {
            const index = y * width + x;
            if (sampled[index]) continue;
            sampled[index] = 1;
            for (let frame = 0; frame < frames; frame++) {
              const i = (index + frame * width * height) * 4;
              if (rgba[i + 3] === 0) continue;
              const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
              const key = r >> 3 << 10 | g >> 3 << 5 | b >> 3;
              if (!buckets.has(key)) buckets.set(key, [0, 0, 0, 0]);
              const bucket = buckets.get(key);
              bucket[0] += r;
              bucket[1] += g;
              bucket[2] += b;
              bucket[3]++;
              pixels++;
            }
          }
        }
      }
    }
    const colors = [...buckets.values()].sort((a, b) => b[3] - a[3]).slice(0, limit2).map(([r, g, b, count]) => {
      const rgb = [r, g, b].map((value) => Math.round(value / count));
      return { rgb, luminance: Number(((rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722) / 255).toFixed(3)), count };
    });
    return { colors, sampledVisiblePixels: pixels, rgbBucketSize: 8 };
  }
  function roleStatistics(records) {
    const density = densityReference(uniqueDensityRecords(records), false);
    const byFace = Object.fromEntries(FACE_KEYS.flatMap((face) => {
      const local = records.filter((record) => record.key === face);
      if (!local.length) return [];
      return [[face, densityReference(uniqueDensityRecords(local), false).physical]];
    }));
    return { density: density.physical, byFace, sampleCount: density.sampleCount };
  }
  function sampleUvDensities(cubes) {
    const reader = createUvReader({ classifyTransparency: true });
    return cubes.map((cube) => {
      const records = cubeFaceRecords([cube], reader);
      return {
        ...roleStatistics(records.filter((record) => styleRole(record) === "body")),
        faces: records.filter((record) => record.physicalDensity && insideAtlas(record.rect, record.metrics) && record.rotation % 90 === 0).map((record) => ({
          face: record.key,
          sample: record.sample?.kind ?? "unknown",
          role: styleRole(record),
          physicalPixelsPerUnit: record.physicalDensity,
          pixelSize: record.physicalSize,
          logicalStep: record.metrics.scale.map((value) => 1 / value),
          rotation: record.rotation
        }))
      };
    });
  }
  function styleProfileId(basis) {
    let hash = 2166136261;
    for (const char of JSON.stringify(basis)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return `uv_${(hash >>> 0).toString(16).padStart(8, "0")}`;
  }
  function usableUvRegion(record) {
    return record.metrics && insideAtlas(record.rect, record.metrics) && record.rotation % 90 === 0;
  }
  function analyzeUvStyle(args = {}) {
    const state = checkProject(args);
    const { limit: limit2 = 20, offset = 0, excludeDecorations = true } = args;
    const cubes = resolveCubes(args.targets, { includeChildren: args.includeChildren !== false, all: !args.targets?.length });
    if (!cubes.length) return failure("NO_UV_TARGETS", "\u6CA1\u6709\u627E\u5230\u53EF\u91C7\u6837\u7684\u65B9\u5757\u3002");
    const reader = createUvReader({ classifyTransparency: true });
    const records = cubeFaceRecords(cubes, reader);
    if (args.roleHints?.length) {
      const scope = new Set(cubes);
      const hints = /* @__PURE__ */ new Map();
      for (const { target, role } of args.roleHints) {
        const targets = resolveCubes([target]).filter((cube) => scope.has(cube));
        if (!targets.length) return failure("UV_STYLE_ROLE_OUTSIDE_SCOPE", `\u89D2\u8272\u63D0\u793A ${target} \u672A\u5305\u542B\u5728\u91C7\u6837\u8303\u56F4\u5185\u3002`);
        for (const cube of targets) {
          if (hints.has(cube) && hints.get(cube) !== role) {
            return failure("UV_STYLE_ROLE_CONFLICT", `\u65B9\u5757 ${cube.name} \u6709\u76F8\u4E92\u51B2\u7A81\u7684\u89D2\u8272\u63D0\u793A\u3002`);
          }
          hints.set(cube, role);
        }
      }
      for (const record of records) record.roleHint = hints.get(record.cube);
    }
    const valid = records.filter(usableUvRegion);
    const atlases = rectGroups(valid);
    const regions = [...atlases.values()].flatMap((groups) => [...groups.values()]);
    const solid = regions.filter((group) => group.entries[0].sample?.kind === "solid");
    const shared = regions.filter((group) => group.entries.length > 1);
    const overlapping = /* @__PURE__ */ new Set();
    const validCount = valid.length;
    const boxCount = valid.filter((record) => record.cube.box_uv).length;
    const mirroredCount = valid.filter((record) => record.cube.box_uv ? record.cube.mirror_uv : record.uv[0] > record.uv[2] !== record.uv[1] > record.uv[3]).length;
    const body = bodyDensity(valid, excludeDecorations);
    const samples = { pattern: 0, solid: 0, blank: 0, unknown: records.length - validCount };
    const bones = /* @__PURE__ */ new Map();
    const roles = /* @__PURE__ */ new Map();
    for (const record of valid) {
      samples[record.sample?.kind ?? "unknown"]++;
      const bone = record.cube.parent?.uuid ? record.cube.parent : null;
      if (!bones.has(bone)) bones.set(bone, []);
      bones.get(bone).push(record);
      const role = styleRole(record, excludeDecorations);
      if (!roles.has(role)) roles.set(role, []);
      roles.get(role).push(record);
    }
    const textureSet = args.targets?.length ? new Set(records.map((record) => record.texture).filter(Boolean)) : /* @__PURE__ */ new Set([...globalThis.Texture?.all ?? [], ...atlases.keys()]);
    const textures = [];
    const gaps = [];
    let assignedMinimum = Infinity;
    for (const texture of textureSet) {
      const metrics = reader.metrics(texture);
      if (!metrics) continue;
      const groups = [...atlases.get(texture)?.values() ?? []];
      const { spacing: observedSpacing, overlapping: localOverlap } = atlasSpacing(groups);
      for (const group of localOverlap) overlapping.add(group);
      gaps.push(...observedSpacing);
      for (const { rect } of groups) {
        const [left, top, right, bottom] = pixelBounds(rect);
        assignedMinimum = Math.min(assignedMinimum, right - left, bottom - top);
      }
      textures.push({
        ...serializeTexture(metrics),
        hasLayers: hasLayers(texture),
        observedGridPixels: [alignedGrid(groups, 0), alignedGrid(groups, 1)],
        pixelAlignedRegions: groups.filter(({ rect }) => rect.every(Number.isInteger)).length,
        regions: groups.length,
        spacing: rankedCounts(observedSpacing, limit2)
      });
    }
    const independentCount = regions.filter((group) => group.entries.length === 1 && !overlapping.has(group)).length;
    const decorations = valid.filter((record) => record.decoration || ["pattern_overlay", "trim", "hair_tip", "eye_highlight"].includes(styleRole(record, excludeDecorations)));
    const spacing = rankedCounts(gaps, limit2);
    const roleDensities = Object.fromEntries(STYLE_ROLES.filter((role) => roles.has(role)).map((role) => [role, roleStatistics(roles.get(role))]));
    const densityRatiosForBody = uniqueDensityRecords((roles.get("body") ?? []).filter((record) => record.sample?.kind === "pattern")).flatMap((record) => densityRatios(record, body)).filter(positive);
    const agreement = densityRatiosForBody.length ? densityRatiosForBody.filter((ratio) => ratio >= 2 / 3 && ratio <= 1.5).length / densityRatiosForBody.length : 0;
    const profile = {
      schemaVersion: STYLE_VERSION,
      source: "observed_uv",
      authorReviewed: false,
      logicalResolution: projectUvSize(),
      physicalResolution: textures.length === 1 ? textures[0].pixelSize : null,
      mainDensity: body.physical,
      mainLogicalDensity: body.logical,
      roleDensities,
      uvStep: textures.length === 1 ? textures[0].quantizationStep : null,
      minimumFacePixels: Number.isFinite(assignedMinimum) ? assignedMinimum : null,
      preferredUVMode: !validCount || boxCount * 2 === validCount ? null : boxCount * 2 > validCount ? "box" : "per_face",
      padding: spacing.find((item) => Number.isInteger(item.value))?.value ?? null,
      decorationPolicy: decorations.length ? "allow_exception" : "insufficient_evidence",
      confidence: Number((agreement * Math.min(...body.axes.map((axis) => axis.physical.samples), 12) / 12 * (records.length ? 1 - samples.unknown / records.length : 0)).toFixed(3))
    };
    profile.profileId = styleProfileId([state.projectId, cubes.map((cube) => cube.uuid).sort(), profile]);
    const typeSummary = [...roles].map(([role, rows]) => ({
      role,
      faces: rows.length,
      density: roleDensities[role],
      commonPixelSizes: rankedCounts(rows.map((record) => [snap(record.rect[2] - record.rect[0]), snap(record.rect[3] - record.rect[1])]), limit2),
      sampleKinds: rankedCounts(rows.map((record) => record.sample?.kind ?? "unknown"), limit2),
      highDensityFaces: rows.filter((record) => record.sample?.kind === "pattern" && densityRatios(record, body).some((ratio) => ratio > 1.5)).length
    }));
    return {
      ok: true,
      ...state,
      profile,
      textures,
      totalCubes: cubes.length,
      totalFaces: records.length,
      samples,
      mainDensity: reportDensity(body, args),
      byBone: [...bones].slice(offset, offset + limit2).map(([bone, rows]) => ({
        boneId: bone?.uuid ?? null,
        name: bone?.name ?? null,
        faces: rows.length,
        ...reportDensity(bodyDensity(rows, excludeDecorations), args)
      })),
      totalBones: bones.size,
      commonUVSizes: rankedCounts(valid.map((record) => [snap(Math.abs(record.uv[0] - record.uv[2])), snap(Math.abs(record.uv[1] - record.uv[3]))]), limit2),
      assignments: {
        validFaces: validCount,
        boxFaces: boxCount,
        independentFaces: independentCount,
        mirroredFaces: mirroredCount,
        overlappingRegions: overlapping.size,
        independentRatio: validCount ? independentCount / validCount : null,
        mirrorRatio: validCount ? mirroredCount / validCount : null
      },
      decorations: { faces: decorations.length, sampleKinds: rankedCounts(decorations.map((record) => record.sample?.kind ?? "unknown"), limit2) },
      solidRegions: solid.slice(offset, offset + limit2).map((group) => ({ ...sharedReport(group), rgba: group.entries[0].sample.color ?? null })),
      totalSolidRegions: solid.length,
      sharedUV: shared.slice(offset, offset + limit2).map(sharedReport),
      totalSharedUV: shared.length,
      palette: sampledColors(atlases, reader, limit2),
      byRole: typeSummary,
      spacing
    };
  }
  function regionIsIntentional(group, args) {
    const first = group.entries[0];
    return args.allowSolidColorSharing && first.sample?.kind === "solid" || args.intentionalSharedRegions?.some((mark) => {
      if (mark.textureId !== first.texture.uuid) return false;
      const marked = continuousRect(mark.uv, first.metrics.scale);
      return marked?.every((value, index) => Math.abs(value - group.rect[index]) < EPSILON2);
    });
  }
  function seamUsesDifferentColors(bitmap, metrics, a, b, padding) {
    if (!bitmap) return false;
    const { width, height, frames } = metrics;
    const { data } = bitmap;
    for (let perpendicular = 0; perpendicular < 2; perpendicular++) {
      const along = 1 - perpendicular;
      const [first, second] = a[perpendicular] < b[perpendicular] ? [a, b] : [b, a];
      if (first[perpendicular + 2] > second[perpendicular] || second[perpendicular] - first[perpendicular + 2] > padding) continue;
      const start = Math.max(first[along], second[along]);
      const end = Math.min(first[along + 2], second[along + 2]);
      const firstPixel = Math.ceil(first[perpendicular + 2]) - 1;
      const secondPixel = Math.floor(second[perpendicular]);
      if (firstPixel === secondPixel && start < end) return true;
      for (let frame = 0; frame < frames; frame++) {
        const startIndex = frame * width * height;
        for (let pos = Math.floor(start); pos < Math.ceil(end) && start < end; pos++) {
          const from = (startIndex + (perpendicular ? firstPixel * width + pos : pos * width + firstPixel)) * 4;
          const to = (startIndex + (perpendicular ? secondPixel * width + pos : pos * width + secondPixel)) * 4;
          const firstAlpha = data[from + 3], secondAlpha = data[to + 3];
          if (firstAlpha !== secondAlpha || firstAlpha && (data[from] !== data[to] || data[from + 1] !== data[to + 1] || data[from + 2] !== data[to + 2])) return true;
        }
      }
    }
    return false;
  }
  function inspectUvQuality(args = {}) {
    const state = checkProject(args);
    const selected = new Set(targetQuery(args));
    const reader = createUvReader();
    const records = cubeFaceRecords(projectCubes(), reader);
    const local = records.filter((record) => selected.has(record.cube));
    const baseline = densityReference(records, args.excludeDecorations);
    const densityTolerance = args.densityTolerance ?? 2;
    const stretchTolerance = args.stretchTolerance ?? 2;
    const padding = args.padding ?? 1;
    const limit2 = args.limit ?? 50, offset = args.offset ?? 0;
    const issues = [], counts = {};
    let totalIssues = 0, intentionalShares = 0;
    const add2 = (code, details) => {
      counts[code] = (counts[code] ?? 0) + 1;
      if (totalIssues >= offset && issues.length < limit2) issues.push({ code, ...details });
      totalIssues++;
    };
    for (const record of local) {
      const face = faceId(record);
      if (!record.metrics) {
        add2("MISSING_TEXTURE", { face });
        continue;
      }
      if (!record.rect) {
        if (record.geometry.every(positive)) add2("DEGENERATE_UV", { face, uv: record.uv });
        continue;
      }
      if (!insideAtlas(record.rect, record.metrics)) add2("UV_OUT_OF_BOUNDS", { face, uv: record.uv, frameSize: [record.metrics.width, record.metrics.height] });
      if (record.rect.some((value) => !Number.isInteger(value))) add2("PIXEL_MISALIGNED", { face, pixelBounds: record.rect });
      if (record.rotation % 90 !== 0) add2("INVALID_UV_ROTATION", { face, rotation: record.rotation });
      if (record.sample?.kind === "blank") add2("BLANK_SAMPLE", { face, uv: record.uv });
      if (["solid", "blank"].includes(record.sample?.kind) || !record.physicalDensity) continue;
      const ratios = densityRatios(record, baseline);
      const stretch = ratios.every(positive) ? ratios[0] / ratios[1] : record.physicalDensity[0] / record.physicalDensity[1];
      if (stretch > stretchTolerance || stretch < 1 / stretchTolerance) add2("UV_STRETCHED", { face, ratio: stretch });
      if (ratios.some((ratio) => ratio !== null && (ratio > densityTolerance || ratio < 1 / densityTolerance))) {
        add2("DENSITY_MISMATCH", { face, ratios, physicalPixelsPerUnit: record.physicalDensity });
      }
      if (ratios.every((ratio) => ratio !== null && ratio > densityTolerance) || ratios.every((ratio) => ratio !== null && ratio < 1 / densityTolerance)) {
        add2("MIXED_DENSITY", { face, ratios });
      }
    }
    const atlases = rectGroups([...records, ...meshFaceRecords(reader)]);
    for (const atlas of atlases.values()) {
      const groups = [...atlas.values()].sort((a, b) => a.rect[0] - b.rect[0]);
      const inScope = new Set(groups.filter((group) => group.entries.some((record) => selected.has(record.cube))));
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i], record = group.entries[0];
        if (inScope.has(group) && group.entries.length > 1) {
          if (regionIsIntentional(group, args)) intentionalShares++;
          else add2("UNEXPECTED_UV_SHARE", sharedReport(group));
        }
        for (let j = i + 1; j < groups.length; j++) {
          const other = groups[j], otherRecord = other.entries[0];
          if (other.rect[0] > group.rect[2] + padding) break;
          if (other.rect[1] > group.rect[3] + padding || group.rect[1] > other.rect[3] + padding) continue;
          if (!inScope.has(group) && !inScope.has(other)) continue;
          const pair = {
            faces: [faceId(record), faceId(otherRecord)],
            uvs: [uvBounds(record), uvBounds(otherRecord)],
            faceCounts: [group.entries.length, other.entries.length]
          };
          if (overlaps(group.rect, other.rect)) {
            add2("UV_OVERLAP", { ...pair, ...record.mesh || otherRecord.mesh ? { meshBoundsOnly: true } : {} });
          } else if (insideAtlas(group.rect, record.metrics) && insideAtlas(other.rect, record.metrics) && seamUsesDifferentColors(reader.bitmap(record.metrics), record.metrics, group.rect, other.rect, padding)) {
            add2("CROSS_REGION_BLEED", pair);
          }
        }
      }
    }
    return {
      ok: true,
      ...state,
      logicalResolution: projectUvSize(),
      cubes: selected.size,
      faces: local.length,
      density: reportDensity(baseline, args),
      unreadableSamples: local.filter((record) => record.sample?.kind === "unknown").length,
      intentionalShares,
      totalIssues,
      counts,
      offset,
      limit: limit2,
      issues
    };
  }
  function assignUvDensity(args) {
    const state = checkProject(args);
    const plan = prepareUvAssignment(args);
    if (!plan.ok) return { ...state, ...plan };
    if (args.previewOnly !== false) return { ...plan.preview, ...state, applied: false };
    const result = runTransaction("\u7EE7\u627F UV \u5BC6\u5EA6", {
      projectId: state.projectId,
      expectedRevision: state.revision,
      elements: plan.elements,
      textures: plan.textures,
      bitmap: plan.bitmap,
      uv_mode: plan.uv_mode,
      operation: { ...args, type: "assign_uv_inherit_density" }
    }, plan.apply);
    return { ...result, ...checkProject({ projectId: state.projectId }) };
  }
  function uvTools(z) {
    const scope = {
      ...projectParameters(z),
      targets: z.array(z.string()).min(1).max(500).optional(),
      includeChildren: z.boolean().optional(),
      all: z.boolean().optional(),
      excludeDecorations: z.boolean().optional().describe("\u9ED8\u8BA4\u6392\u9664\u88C5\u9970\u6807\u8BB0\u6216\u957F\u5BBD\u9AD8\u5747\u4E0D\u8D85\u8FC7\u4E00\u5355\u4F4D\u7684\u65B9\u5757\u3002\u7EAF\u8272\u548C\u900F\u660E\u91C7\u6837\u59CB\u7EC8\u6392\u9664\u3002")
    };
    const read = {
      ...scope,
      includeLogicalUV: z.boolean().optional(),
      includePhysicalPixels: z.boolean().optional(),
      densityTolerance: z.number().min(1).max(100).optional(),
      offset: z.number().int().nonnegative().optional(),
      limit: z.number().int().min(1).max(500).optional()
    };
    const padding = z.number().int().min(0).max(64).optional().describe("\u56FE\u96C6\u4E2D\u7684\u7269\u7406\u50CF\u7D20\u5B89\u5168\u8FB9\u8DDD\uFF0C\u9ED8\u8BA4 1\u3002");
    return [{
      name: "analyze_uv_density",
      description: "\u7EDF\u8BA1\u9010\u9762\u53CA\u76D2\u5F0F UV \u7684\u6A2A\u7EB5\u5BC6\u5EA6\u3001\u7269\u7406\u50CF\u7D20\u500D\u7387\u548C\u6309\u9AA8\u9ABC\u7684\u5206\u5E03\uFF0C\u5E76\u6807\u51FA\u9AD8\u5BC6\u5EA6\u3001\u7591\u4F3C\u6DF7\u7D20\u548C\u5171\u4EAB\u533A\u57DF\u3002",
      parameters: z.object({ ...read, groupByBone: z.boolean().optional(), includeFaces: z.boolean().optional() }),
      execute: analyzeUvDensity
    }, {
      name: "analyze_uv_style",
      description: "\u4ECE\u5B8C\u6574\u5DE5\u7A0B\u6216\u6307\u5B9A\u65B9\u5757\u3001\u9AA8\u9ABC\u7684\u5B9E\u9645\u8D34\u56FE\u91C7\u6837\uFF0C\u7EDF\u8BA1 UV \u5BC6\u5EA6\u3001\u5E03\u5C40\u3001\u8272\u9636\u4E0E\u95F4\u8DDD\uFF0C\u8FD4\u56DE\u53EF\u590D\u7528\u7684\u63A8\u65AD\u98CE\u683C\u914D\u7F6E\u3002",
      parameters: z.object({ ...read, roleHints: z.array(z.object({ target: z.string().min(1), role: z.enum(STYLE_ROLES) })).max(100).optional().describe("\u5BF9\u91C7\u6837\u8303\u56F4\u5185\u7684\u65B9\u5757\u6216\u9AA8\u9ABC\u6307\u5B9A\u90E8\u4EF6\u7528\u9014\uFF0C\u53EA\u5F71\u54CD\u7EDF\u8BA1\u5206\u7EC4\u3002") }),
      execute: analyzeUvStyle
    }, {
      name: "assign_uv_inherit_density",
      description: "\u6309\u53C2\u8003\u65B9\u5757\u6216\u9AA8\u9ABC\u7EE7\u627F\u7269\u7406\u50CF\u7D20\u5BC6\u5EA6\u3002\u53EF\u72EC\u7ACB\u5206\u914D\u3001\u590D\u5236\u50CF\u7D20\u6216\u955C\u50CF\u5171\u4EAB\u3002\u9ED8\u8BA4\u53EA\u9884\u89C8\uFF0C\u663E\u5F0F\u63D0\u4EA4\u4F7F\u7528\u4E00\u6B21\u539F\u751F\u64A4\u9500\u3002",
      parameters: z.object({
        ...scope,
        reference: z.string().optional(),
        faces: z.array(z.enum(FACE_KEYS)).min(1).max(6).optional(),
        mode: z.literal("per_face").optional(),
        densityMode: z.literal("inherit").optional(),
        independent: z.boolean().optional(),
        mirror: z.boolean().optional(),
        padding,
        uvPolicy: uvStylePolicySchema(z).optional(),
        allowAtlasGrowth: z.boolean().optional(),
        preserveExistingPixels: z.boolean().optional(),
        copyPixels: z.boolean().optional(),
        region: z.object({
          x: z.number().int().nonnegative(),
          y: z.number().int().nonnegative(),
          width: z.number().int().positive(),
          height: z.number().int().positive()
        }).optional().describe("\u5141\u8BB8\u5206\u914D\u7684\u56FE\u96C6\u533A\u57DF\uFF0C\u5355\u4F4D\u4E3A\u7269\u7406\u50CF\u7D20\u3002"),
        previewOnly: z.boolean().optional()
      }),
      execute: assignUvDensity
    }, {
      name: "inspect_uv_quality",
      description: "\u68C0\u67E5\u8D8A\u754C\u3001\u62C9\u4F38\u3001\u91CD\u53E0\u3001\u5171\u4EAB\u3001\u6DF7\u7D20\u3001\u7A7A\u767D\u91C7\u6837\u3001\u4E32\u8272\u548C\u50CF\u7D20\u5BF9\u9F50\u3002\u53EF\u6807\u8BB0\u6709\u610F\u5171\u4EAB\u7684\u7EAF\u8272\u533A\u57DF\u3002",
      parameters: z.object({
        ...read,
        padding,
        stretchTolerance: z.number().min(1).max(100).optional(),
        allowSolidColorSharing: z.boolean().optional(),
        intentionalSharedRegions: z.array(z.object({ textureId: z.string(), uv: z.tuple([z.number(), z.number(), z.number(), z.number()]) })).max(500).optional()
      }),
      execute: inspectUvQuality
    }];
  }

  // src/modeling.js
  var AXES = ["x", "y", "z"];
  var FACES = ["north", "east", "south", "west", "up", "down"];
  var FACE_AXES2 = { north: 2, east: 0, south: 2, west: 0, up: 1, down: 1 };
  var FACE_SIDES = { north: -1, east: 1, south: 1, west: -1, up: 1, down: -1 };
  var FACE_UV_AXES = {
    north: [[0, -1], [1, -1]],
    east: [[2, -1], [1, -1]],
    south: [[0, 1], [1, -1]],
    west: [[2, 1], [1, -1]],
    up: [[0, 1], [2, 1]],
    down: [[0, 1], [2, -1]]
  };
  var RAD = Math.PI / 180;
  var EPS = 1e-7;
  var WORLD_TOLERANCE = 1e-5;
  var vec2 = (values) => new THREE.Vector3().fromArray(values);
  var unit = (axis, sign = 1) => new THREE.Vector3().setComponent(axis, sign);
  var root = (parent) => parent || "root";
  var isRig = () => Boolean(globalThis.Format?.bone_rig);
  var rotationOrder = () => globalThis.Format?.euler_order || "ZYX";
  var axisIndex = (axis) => typeof axis === "number" ? axis : AXES.indexOf(axis?.replace(/^local_/, ""));
  var longestAxis = (size) => size.indexOf(Math.max(...size));
  function fail(code, message, details) {
    throw modelError(code, message, details);
  }
  function requireNear(actual, expected, label) {
    const error = actual.distanceTo(expected);
    if (!(error <= WORLD_TOLERANCE)) {
      fail("GEOMETRY_MISMATCH", `${label}\u7684\u4E16\u754C\u5750\u6807\u8D85\u51FA\u5141\u8BB8\u8BEF\u5DEE\u3002`, {
        expected: expected.toArray(),
        actual: actual.toArray(),
        error
      });
    }
    return error;
  }
  function verifyVertices(actual, expected, label) {
    return Math.max(...actual.vertices.map((vertex, index) => requireNear(vertex, expected[index], label)));
  }
  function inverse(matrix) {
    const determinant = matrix.determinant();
    if (!Number.isFinite(determinant) || determinant === 0) {
      fail("NON_INVERTIBLE_TRANSFORM", "\u7236\u7EA7\u53D8\u6362\u65E0\u6CD5\u6C42\u9006\u3002");
    }
    return matrix.clone().invert();
  }
  function modelMatrix(parent) {
    const matrix = parentMatrix(parent).clone();
    if (isRig() && parent instanceof Group && (parent.getTypeBehavior?.("use_absolute_position") ?? true)) {
      matrix.multiply(new THREE.Matrix4().makeTranslation(...parent.origin.map((value) => -value)));
    }
    return matrix;
  }
  function quaternion(rotation, order = rotationOrder()) {
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation.map((value) => value * RAD), order));
  }
  function angles(orientation2) {
    const matrix = new THREE.Matrix4().makeRotationFromQuaternion(orientation2).elements;
    const [i, j, k] = Array.from(rotationOrder(), (key) => AXES.indexOf(key.toLowerCase()));
    const sign = (j - i + 3) % 3 === 1 ? 1 : -1;
    const at = (row, column) => matrix[column * 4 + row];
    const cosine = Math.hypot(at(j, k), at(k, k));
    const degrees = [0, 0, 0];
    degrees[j] = Math.atan2(sign * at(i, k), cosine) / RAD;
    if (cosine > 1e-12) {
      degrees[i] = Math.atan2(-sign * at(j, k), at(k, k)) / RAD;
      degrees[k] = Math.atan2(-sign * at(i, j), at(i, i)) / RAD;
    } else {
      degrees[i] = Math.atan2(sign * at(k, j), at(j, j)) / RAD;
    }
    return degrees;
  }
  function vertexIndex(vertex) {
    if (vertex === void 0) return 7;
    if (typeof vertex === "string") return Number(vertex.slice(1));
    if (typeof vertex === "number") return vertex;
    return vertex.reduce((index, sign, axis) => index | (sign > 0 ? 1 << axis : 0), 0);
  }
  function findFeature(features, id, kind) {
    const feature = features.find((entry) => entry.id === id);
    if (!feature) fail("INVALID_FEATURE", `\u627E\u4E0D\u5230${kind} ${id}\u3002`);
    return feature;
  }
  function edgeFor(geometry2, edge) {
    if (Array.isArray(edge)) {
      const [first, second] = edge.map(vertexIndex);
      const match = geometry2.edges.find((item) => item.vertices.includes(first) && item.vertices.includes(second));
      if (match && first !== second) return match;
      fail("INVALID_EDGE", "\u6307\u5B9A\u7684\u4E24\u4E2A\u89D2\u70B9\u5FC5\u987B\u6784\u6210\u65B9\u5757\u7684\u4E00\u6761\u8FB9\u3002");
    }
    return findFeature(geometry2.edges, typeof edge === "number" ? `e${edge}` : edge, "\u8FB9");
  }
  function selection(targets, includeChildren) {
    const cubes = resolveCubes(targets, { includeChildren });
    if (!cubes.length) fail("TARGET_NOT_FOUND", "\u8BF7\u9009\u62E9\u6216\u6307\u5B9A\u81F3\u5C11\u4E00\u4E2A\u65B9\u5757\u3002");
    return cubes;
  }
  function sourceCube(args) {
    return args.source || args.id ? resolveCube(args.source ?? args.id) : selection()[0];
  }
  function assertBounds(cube, from, to) {
    if (![...from, ...to].every(Number.isFinite)) fail("INVALID_SIZE", "\u65B9\u5757\u5750\u6807\u5FC5\u987B\u662F\u6709\u9650\u6570\u503C\u3002");
    const limiter = globalThis.Format?.cube_size_limiter;
    if (limiter?.test && !globalThis.settings?.deactivate_size_limit?.value && limiter.test(cube, { from, to })) {
      fail("CUBE_SIZE_LIMIT", "\u65B9\u5757\u5C3A\u5BF8\u8D85\u51FA\u5F53\u524D\u683C\u5F0F\u7684\u8303\u56F4\u3002");
    }
  }
  function cubeSpec(cube, { preserveShape = false } = {}) {
    const faces = Object.fromEntries(FACES.flatMap((key) => {
      const face = cube.faces?.[key];
      if (!face) return [];
      return [[key, { ...face.getUndoCopy?.() ?? face, uv: face.uv?.slice(), texture: face.texture }]];
    }));
    return {
      faces,
      box_uv: cube.box_uv,
      uv_offset: cube.uv_offset?.slice(),
      mirror_uv: cube.mirror_uv,
      autouv: 0,
      color: cube.color,
      shade: cube.shade,
      light_emission: cube.light_emission,
      render_order: cube.render_order,
      visibility: cube.visibility,
      export: cube.export,
      ...preserveShape ? { inflate: cube.inflate, stretch: cube.stretch?.slice(), rescale: cube.rescale } : {}
    };
  }
  function appearance(spec, options) {
    const color = options.material?.color ?? options.color;
    const texture = options.material?.texture ?? options.texture;
    if (color !== void 0) spec.color = color;
    if (options.shade !== void 0) spec.shade = options.shade;
    if (texture !== void 0) {
      const textures = globalThis.Texture?.all ?? [];
      const matches2 = textures.filter((item) => item.name === texture);
      const match = textures.find((item) => item.uuid === texture) ?? (matches2.length === 1 ? matches2[0] : null);
      if (!match) fail("TEXTURE_NOT_FOUND", `\u65E0\u6CD5\u7528\u552F\u4E00\u540D\u79F0\u6216 UUID \u627E\u5230\u7EB9\u7406 ${texture}\u3002`);
      for (const face of Object.values(spec.faces)) {
        if (face.texture !== null) face.texture = match.uuid;
      }
    }
  }
  function summary(cube) {
    return {
      uuid: cube.uuid,
      name: cube.name,
      parent: cube.parent?.uuid ?? null,
      from: cube.from.slice(),
      to: cube.to.slice(),
      origin: cube.origin.slice(),
      rotation: cube.rotation.slice()
    };
  }
  function createCube(tx, plan, parent) {
    const cube = tx.createCube(plan.detached ?? plan.spec, root(parent));
    assertBounds(cube, cube.from, cube.to);
    return cube;
  }
  function prepared(apply, { elements = [], groups = [], textures = [], outliner = false, ...options } = {}) {
    return { elements, groups, textures, outliner, ...options, apply };
  }
  function hasTexture(face) {
    if (!face || face.texture === null) return false;
    return Boolean(face.getTexture?.() || globalThis.Texture?.all?.some((texture) => texture.uuid === face.texture));
  }
  function uvReferenceFace(cube, key) {
    const valid = (face) => {
      const entry = cube.faces?.[face];
      return hasTexture(entry) && (cube.box_uv || entry.uv?.length === 4 && entry.uv.every(Number.isFinite) && entry.uv[0] !== entry.uv[2] && entry.uv[1] !== entry.uv[3]);
    };
    return valid(key) ? key : FACES.find(valid);
  }
  function prepareCreatedCubes(plans, apply, inheritByDefault = false) {
    const requests = /* @__PURE__ */ new Map();
    for (const plan of plans) {
      const { options, uvParent } = plan;
      if (plan.group || !plan.referenceCube) continue;
      const policy = options.uvPolicy;
      const referenceCube = policy ? resolveUvStyleReference(policy, plan.referenceCube) : plan.referenceCube;
      if (globalThis.Format?.rotate_cubes === false && plan.spec.rotation.some((angle) => Math.abs(angle) > EPS)) {
        fail("CUBE_ROTATION_UNSUPPORTED", "\u5F53\u524D\u683C\u5F0F\u4E0D\u652F\u6301\u6240\u9700\u7684\u65B9\u5757\u5C40\u90E8\u65CB\u8F6C\u3002");
      }
      const inherit = options.inheritUVScale ?? inheritByDefault;
      const layout = policy ? policy.independent === false ? "share" : "independent" : options.uvLayout ?? (inherit || options.uvDensity !== void 0 ? "independent" : "share");
      if (layout === "share" && options.uvDensity !== void 0) fail("INVALID_UV_OPTIONS", "\u663E\u5F0F UV \u5BC6\u5EA6\u9700\u8981\u72EC\u7ACB UV\u3002");
      if (layout === "share" && !policy) {
        continue;
      }
      const { spec } = plan;
      const size = spec.to.map((value, axis) => Math.abs((value - spec.from[axis] + 2 * (spec.inflate ?? 0)) * (spec.stretch?.[axis] ?? 1)));
      const faces = FACES.flatMap((face) => {
        if (spec.faces[face]?.texture === null || FACE_UV_AXES[face].some(([axis]) => size[axis] <= EPS)) return [];
        const referenceFace = uvReferenceFace(referenceCube, face);
        return referenceFace ? [{ face, referenceCube, referenceFace, pixelsPerUnit: options.uvDensity }] : [];
      });
      if (!faces.length) {
        if (policy || options.uvLayout === "independent" || options.uvDensity !== void 0) {
          fail("NO_UV_FACES", "\u72EC\u7ACB UV \u9700\u8981\u81F3\u5C11\u4E00\u4E2A\u6709\u7EB9\u7406\u7684\u6E90\u9762\u53CA\u4E00\u4E2A\u6709\u6548\u76EE\u6807\u9762\u3002");
        }
        continue;
      }
      if (globalThis.Format?.box_uv && !globalThis.Format?.optional_box_uv && options.uvLayout === void 0 && options.uvDensity === void 0 && !policy) continue;
      const cube = new Cube(spec);
      plan.detached = cube;
      const padding = options.uvPadding ?? 1;
      const copyPixels = policy?.copyPixels ?? options.copyPixels ?? true;
      const key = JSON.stringify([layout, padding, copyPixels, policy]);
      const request = requests.get(key) ?? { layout, padding, copyPixels, uvPolicy: policy, faces: [] };
      request.faces.push(...faces.map((face) => ({ ...face, cube, parent: uvParent })));
      requests.set(key, request);
    }
    const uvPlans = [...requests.values()].map((request) => {
      const plan = prepareFaceUvInheritance(request);
      if (!plan.ok) fail(plan.code, plan.error, plan);
      return plan;
    });
    return prepared((tx) => {
      const result = apply(tx);
      const uv = uvPlans.map((plan) => plan.apply(tx));
      if (uv.length) {
        const styles = uv.flatMap((item) => item.faces.filter((face) => face.style).map(({ cubeId, face, style }) => ({ cubeId, face, ...style })));
        const pixelDiff = uv.flatMap((item) => item.textures.filter((texture) => texture.pixelDiff).map(({ textureId, pixelDiff: pixelDiff2 }) => ({ textureId, ...pixelDiff2 })));
        result.uv = {
          faces: uv.reduce((sum, item) => sum + item.faces.length, 0),
          textures: [...new Set(uv.flatMap((item) => item.textures.map((texture) => texture.textureId)))],
          ...styles.length && { styledFaces: styles.slice(0, 24), styledFaceCount: styles.length },
          ...pixelDiff.length && { pixelDiff }
        };
      }
      return result;
    }, {
      outliner: true,
      elements: uvPlans.flatMap((plan) => plan.elements),
      textures: uvPlans.flatMap((plan) => plan.textures),
      bitmap: uvPlans.some((plan) => plan.bitmap),
      uv_mode: uvPlans.some((plan) => plan.uv_mode)
    });
  }
  function anchorsFor(geometry2, anchor, axis, cube) {
    const bit = 1 << axis;
    if (!anchor || anchor.type === "side") {
      const fixedTo = anchor ? anchor.side === "to" : Math.abs(cube.origin[axis] - cube.to[axis]) < Math.abs(cube.origin[axis] - cube.from[axis]);
      return corners.flatMap((_, index) => Boolean(index & bit) === fixedTo ? [index] : []);
    }
    const indices2 = anchor.type === "vertex" ? [vertexIndex(anchor.corner)] : anchor.type === "edge" ? edgeFor(geometry2, anchor.edge).vertices : findFeature(geometry2.faces, anchor.face, "\u9762").vertices;
    if (indices2.some((index) => (index & bit) !== (indices2[0] & bit))) {
      fail("INVALID_ANCHOR", "\u951A\u70B9\u6A2A\u8DE8\u7F29\u653E\u8F74\u7684\u4E24\u7AEF\uFF0C\u65E0\u6CD5\u8FDB\u884C\u5355\u4FA7\u7F29\u653E\u3002");
    }
    return indices2;
  }
  function scaledUvs(cube, axis, fixedTo, ratio) {
    const next = {};
    if (!(ratio >= 0) || !Number.isFinite(ratio) || ratio === 1) return next;
    for (const key of FACES) {
      const face = cube.faces?.[key];
      if (face?.texture === null || face?.uv?.length !== 4) continue;
      const uvAxis = FACE_UV_AXES[key].findIndex(([faceAxis]) => faceAxis === axis);
      if (uvAxis < 0) continue;
      const turn = ((face.rotation || 0) / 90 % 4 + 4) % 4;
      const rectAxis = (uvAxis + turn) % 2;
      const reversed = uvAxis === 0 ? turn === 1 || turn === 2 : turn === 2 || turn === 3;
      const logicalSign = FACE_UV_AXES[key][uvAxis][1] * (reversed ? -1 : 1);
      const keep = rectAxis + (fixedTo === logicalSign > 0 ? 2 : 0);
      const move = (keep + 2) % 4;
      const uv = face.uv.slice();
      uv[move] = uv[keep] + (uv[move] - uv[keep]) * ratio;
      const texture = face.getTexture?.();
      const project4 = globalThis.Project;
      const limit2 = rectAxis === 0 ? project4?.getUVWidth?.(texture) ?? project4?.texture_width : project4?.getUVHeight?.(texture) ?? project4?.texture_height;
      if (limit2 && (uv[move] < -EPS || uv[move] > limit2 + EPS)) {
        fail("UV_OUT_OF_BOUNDS", `\u4FDD\u6301\u50CF\u7D20\u5BC6\u5EA6\u4F1A\u8BA9 ${key} \u9762\u7684 UV \u8D85\u51FA\u7EB9\u7406\u8303\u56F4\u3002`);
      }
      next[key] = uv;
    }
    return next;
  }
  function prepareResize(args) {
    const cube = sourceCube(args);
    if (cube.locked) fail("TARGET_LOCKED", `\u65B9\u5757 ${cube.name} \u5DF2\u9501\u5B9A\u3002`);
    const before = geometryFor(cube);
    const size = cube.to.map((value, axis2) => value - cube.from[axis2]);
    const axis = axisIndex(args.axis ?? longestAxis(size.map(Math.abs)));
    const indices2 = anchorsFor(before, args.anchor, axis, cube);
    const fixedTo = Boolean(indices2[0] & 1 << axis);
    const from = cube.from.slice();
    const to = cube.to.slice();
    const length = Math.abs(size[axis]) + args.amount;
    if (!Number.isFinite(length) || length < 0) fail("INVALID_SIZE", "\u7F29\u653E\u4E0D\u80FD\u8BA9\u81EA\u7531\u7AEF\u8D8A\u8FC7\u951A\u70B9\u3002");
    const sign = Math.sign(size[axis]) || 1;
    if (fixedTo) from[axis] = to[axis] - length * sign;
    else to[axis] = from[axis] + length * sign;
    const previewGeometry = () => geometryForSpec({
      from,
      to,
      origin: cube.origin,
      rotation: cube.rotation,
      inflate: cube.inflate,
      stretch: cube.stretch,
      rescale: cube.rescale,
      mesh: cube.mesh
    }, cube.parent);
    const rawPreview = previewGeometry();
    const correction = before.localVertices[indices2[0]].getComponent(axis) - rawPreview.localVertices[indices2[0]].getComponent(axis);
    from[axis] += correction;
    to[axis] += correction;
    assertBounds(cube, from, to);
    const preview2 = previewGeometry();
    const edgeLength = before.vertices[0].distanceTo(before.vertices[1 << axis]);
    const ratio = preview2.vertices[0].distanceTo(preview2.vertices[1 << axis]) / edgeLength;
    const replaceBoxUv = Boolean(cube.box_uv && globalThis.Format?.optional_box_uv);
    const uv = args.preserveUVScale && edgeLength > EPS && (!cube.box_uv || replaceBoxUv) ? scaledUvs(cube, axis, fixedTo, ratio) : {};
    const convertUv = replaceBoxUv && Object.keys(uv).length > 0;
    const validate = (after) => {
      requireNear(after.worldPivot, before.worldPivot, "\u539F\u67A2\u8F74");
      return Math.max(...indices2.map((index) => requireNear(after.vertices[index], before.vertices[index], "\u56FA\u5B9A\u951A\u70B9")));
    };
    validate(preview2);
    return prepared(() => {
      cube.from[axis] = from[axis];
      cube.to[axis] = to[axis];
      if (convertUv) cube.box_uv = false;
      for (const [key, rect] of Object.entries(uv)) cube.faces[key].uv = rect;
      const controller = cube.preview_controller;
      controller?.updateGeometry?.(cube);
      controller?.updateUV?.(cube);
      const anchorError = validate(geometryFor(cube));
      return {
        updated: [summary(cube)],
        axis: `local_${AXES[axis]}`,
        amount: args.amount,
        anchorIndices: indices2,
        anchorError,
        ...convertUv ? { uvLayout: "per_face" } : {}
      };
    }, {
      elements: [cube],
      uv_mode: convertUv,
      adaptationPreview: { replacements: [{ cube: cube.uuid, spec: { from, to } }] }
    });
  }
  function frameFor(geometry2, parent) {
    const toLocal = inverse(modelMatrix(parent));
    const basis = new THREE.Matrix4().extractRotation(toLocal.clone().multiply(geometry2.matrix));
    const orientation2 = new THREE.Quaternion().setFromRotationMatrix(basis).normalize();
    const origin = geometry2.worldPivot.clone().applyMatrix4(toLocal);
    const back = orientation2.clone().invert();
    const points = geometry2.vertices.map((point) => point.clone().applyMatrix4(toLocal).sub(origin).applyQuaternion(back));
    const signedSize = points[7].clone().sub(points[0]).toArray();
    return { toLocal, orientation: orientation2, points, signedSize, size: signedSize.map(Math.abs) };
  }
  function resolveExtrusionAxis(axis, direction, size) {
    const signedAxis = typeof direction === "string" && /^[+-][xyz]$/.test(direction) ? direction : null;
    return signedAxis ? AXES.indexOf(signedAxis[1]) : axisIndex(axis === void 0 || axis === "auto" ? longestAxis(size) : axis);
  }
  function extent(spec, origin, ranges) {
    spec.origin = origin.toArray();
    spec.from = ranges.map(([from], axis) => spec.origin[axis] + from);
    spec.to = ranges.map(([, to], axis) => spec.origin[axis] + to);
    return spec;
  }
  function averageVertices(geometry2, indices2) {
    return indices2.reduce((sum, index) => sum.add(geometry2.vertices[index]), new THREE.Vector3()).divideScalar(indices2.length);
  }
  function legacyRotation(frame, axis, sign, corner, delta, length) {
    const from = frame.points[0].toArray();
    const to = frame.points[7].toArray();
    const data = {
      min: from.map((value, i) => Math.min(value, to[i])),
      max: from.map((value, i) => Math.max(value, to[i])),
      size: frame.size,
      origin: [0, 0, 0],
      rotation: angles(frame.orientation)
    };
    const options = { axis, corner: corners[corner], invert: corners[corner][axis] !== sign, length };
    const previous = delta.some(Boolean) ? globalThis.KinkExtrudeModeler?.computeKinkExtrude?.(data, { ...options, rotX: delta[0], rotY: delta[1], rotZ: delta[2] }, rotationOrder())?.Rnew : globalThis.VertexPivotExtrude?.computeVertexPivotExtrude?.(data, options, rotationOrder())?.R;
    if (!previous) return frame.orientation.clone().multiply(quaternion(delta));
    const [x, y, z] = previous;
    const matrix = new THREE.Matrix4().set(...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1);
    return new THREE.Quaternion().setFromRotationMatrix(matrix).normalize();
  }
  function extrusionPlan(source, geometry2, parent, opts, name2) {
    const frame = frameFor(geometry2, parent);
    const axis = resolveExtrusionAxis(opts.axis, opts.direction, frame.size);
    const signedDirection = opts.direction === "positive" || opts.direction?.[0] === "+" ? 1 : opts.direction === "negative" || opts.direction?.[0] === "-" ? -1 : void 0;
    const bit = 1 << axis;
    const rev = frame.signedSize[axis] < 0;
    const preferred = signedDirection === -1 !== rev ? 7 ^ bit : 7;
    const pivotEdge = opts.pivotEdge === void 0 ? void 0 : edgeFor(geometry2, opts.pivotEdge);
    const corner = vertexIndex(pivotEdge?.vertices[0] ?? opts.vertex ?? opts.corner ?? preferred);
    const natural = corners[corner][axis] * (rev ? -1 : 1);
    const sign = (signedDirection ?? natural) * (opts.direction === "inward" || opts.invert ? -1 : 1);
    const section = [0, 1, 2].filter((index) => index !== axis);
    const length = opts.length ?? Math.max(1, frame.size[axis]);
    const overlap = Math.min(opts.overlap ?? 0, opts.maxOverlap ?? Infinity);
    const pivotMode = opts.pivotEdge !== void 0 ? "edge" : opts.pivotMode ?? "vertex";
    if (opts.lockVertex === true && (overlap > 0 || pivotMode !== "vertex")) {
      fail("INCOMPATIBLE_ANCHOR", "\u5171\u7528\u9876\u70B9\u9501\u5B9A\u9700\u8981\u9876\u70B9\u67A2\u8F74\u53CA\u96F6\u8F74\u5411\u91CD\u53E0\u3002");
    }
    const indices2 = pivotMode === "edge" ? pivotEdge.vertices : pivotMode === "face_center" ? corners.flatMap((_, index) => (index & bit) === (corner & bit) ? [index] : []) : [corner];
    if (indices2.some((index) => (index & bit) !== (indices2[0] & bit))) {
      fail("INVALID_ANCHOR", "\u67A2\u8F74\u8FB9\u5FC5\u987B\u4F4D\u4E8E\u5782\u76F4\u4E8E\u5EF6\u5C55\u8F74\u7684\u7AEF\u9762\u3002");
    }
    const anchor = averageVertices(geometry2, indices2);
    const origin = anchor.clone().applyMatrix4(frame.toLocal);
    const delta = opts.rotation ?? [0, 0, 0];
    let orientation2 = legacyRotation(frame, axis, sign, corner, delta, length);
    if (Array.isArray(opts.direction)) {
      const direction = vec2(opts.direction).transformDirection(frame.toLocal);
      if (direction.lengthSq() < EPS) fail("INVALID_DIRECTION", "\u4E16\u754C\u5EF6\u5C55\u65B9\u5411\u4E0D\u80FD\u4E3A\u96F6\u3002");
      const base = unit(axis, sign).applyQuaternion(frame.orientation);
      const align = new THREE.Quaternion().setFromUnitVectors(base, direction);
      orientation2 = orientation2.premultiply(align);
    }
    const fromCorner = indices2[0];
    const localBits = [0, 1, 2].reduce((index, component) => index ^ (frame.signedSize[component] < 0 ? 1 << component : 0), fromCorner);
    const nearVertex = localBits & ~bit | (sign < 0 ? bit : 0);
    const nearIndices = indices2.map((index) => nearVertex & bit | (index ^ fromCorner ^ localBits) & ~bit);
    const sectionSizes = [opts.width ?? frame.size[section[0]], opts.thickness ?? frame.size[section[1]]];
    const ranges = [0, 1, 2].map((component) => {
      if (component === axis) return sign > 0 ? [-overlap, length] : [-length, overlap];
      const dimension = sectionSizes[section.indexOf(component)] * (opts.taper ?? 1);
      if (nearIndices.some((index) => (index ^ nearVertex) & 1 << component)) return [-dimension / 2, dimension / 2];
      return nearVertex & 1 << component ? [-dimension, 0] : [0, dimension];
    });
    const spec = extent({ ...cubeSpec(source), name: name2, rotation: angles(orientation2) }, origin, ranges);
    appearance(spec, opts);
    const lock = opts.lockVertex ?? (overlap === 0 && pivotMode === "vertex");
    const preview2 = geometryForSpec(spec, parent);
    const validate = (actual, reference) => {
      const expected = averageVertices(reference, indices2);
      const pivotError = requireNear(actual.worldPivot, expected, "\u5EF6\u5C55\u67A2\u8F74");
      const joint = averageVertices(actual, nearIndices);
      const anchorError = !overlap ? requireNear(joint, expected, lock ? "\u5171\u7528\u9876\u70B9" : "\u5171\u7528\u951A\u70B9") : joint.distanceTo(expected);
      const vertexError = Math.max(...nearIndices.map((index, pair) => actual.vertices[index].distanceTo(reference.vertices[indices2[pair]])));
      return { pivotError, anchorError, vertexError, anchor: expected.toArray(), sourceVertices: indices2, createdVertices: nearIndices, lockedVertex: lock, overlap };
    };
    validate(preview2, geometry2);
    return { spec, preview: preview2, validate, axis, nextCorner: nearVertex ^ bit };
  }
  function prepareExtrusions(args, steps) {
    const source = sourceCube(args);
    const parent = source.parent;
    const baseOptions = steps ? args.segmentDefaults ?? {} : args;
    const segments = steps ?? [baseOptions];
    const plans = [];
    let view = geometryFor(source);
    let previous = source;
    let tip = args.vertex ?? args.corner ?? baseOptions.vertex ?? baseOptions.corner;
    for (const [index, segment] of segments.entries()) {
      const options = {
        ...baseOptions,
        ...segment,
        axis: segment.axis ?? baseOptions.axis ?? plans.at(-1)?.axis,
        vertex: segment.vertex ?? segment.corner ?? tip
      };
      const name2 = segment.name ?? (steps ? `${args.name ?? `${source.name}_bend`}_${index + 1}` : `${source.name}_extrude`);
      const plan = extrusionPlan(previous, view, parent, options, name2);
      plans.push({ ...plan, options, referenceCube: source, uvParent: parent });
      previous = plan.spec;
      view = plan.preview;
      tip = plan.nextCorner;
    }
    const prepared2 = prepareCreatedCubes(plans, (tx) => {
      let actualSource = geometryFor(source);
      const created = plans.map((plan) => {
        const cube = createCube(tx, plan, parent);
        const actual = geometryFor(cube);
        const joint = plan.validate(actual, actualSource);
        actualSource = actual;
        return { ...summary(cube), joint, axis: `local_${AXES[plan.axis]}`, nextCorner: plan.nextCorner };
      });
      return { source: source.uuid, created };
    }, true);
    prepared2.adaptationPreview = { candidates: plans.map((plan) => ({ spec: plan.spec, parent: parent?.uuid ?? "root" })) };
    return prepared2;
  }
  function layerNormal(geometry2, normal) {
    if (!Array.isArray(normal)) return findFeature(geometry2.faces, normal ?? "south", "\u9762").normal;
    const local = vec2(normal);
    if (local.lengthSq() < EPS) fail("INVALID_DIRECTION", "\u5C42\u53E0\u6CD5\u7EBF\u4E0D\u80FD\u4E3A\u96F6\u3002");
    return local.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(geometry2.matrix));
  }
  function layerPlan(source, geometry2, options, name2) {
    const rawSize = source.to.map((value, axis2) => value - source.from[axis2]);
    const axis = axisIndex(options.axis ?? longestAxis(rawSize.map(Math.abs)));
    const scale = Array.isArray(options.scale) ? options.scale : [0, 1, 2].map(() => options.scale ?? 1);
    const size = rawSize.map((value, index) => (Math.sign(value) || 1) * (options.size?.[index] ?? (index === axis && options.length !== void 0 ? options.length : Math.abs(value) * scale[index])));
    const worldPivot = geometry2.worldPivot.clone().addScaledVector(layerNormal(geometry2, options.normal), options.offset ?? 0);
    const origin = worldPivot.clone().applyMatrix4(inverse(modelMatrix(source.parent)));
    const ranges = size.map((value, index) => {
      const center = (source.from[index] + source.to[index]) / 2 - source.origin[index];
      return [center - value / 2, center + value / 2];
    });
    const spec = extent({ ...cubeSpec(source, { preserveShape: true }), name: name2, rotation: source.rotation.slice() }, origin, ranges);
    appearance(spec, options);
    return { spec, worldPivot, source, options, referenceCube: source, uvParent: source.parent };
  }
  function prepareLayered(args) {
    const cubes = selection(args.targets ?? args.source, args.includeChildren);
    const layers = (args.layers ?? [args]).map((item, index) => {
      const options = { ...args, ...item };
      const overrides = new Map((options.adjustments ?? []).map(({ id, ...override }) => {
        const cube = resolveCube(id);
        if (!cubes.includes(cube)) fail("INVALID_TARGET", `\u9010\u5757\u8C03\u6574\u7684\u65B9\u5757 ${id} \u4E0D\u5728\u6E90\u9009\u533A\u3002`);
        return [cube, override];
      }));
      const plans = cubes.map((cube) => {
        const params = { ...options, ...overrides.get(cube) };
        const name2 = overrides.get(cube)?.name ?? `${cube.name}${options.suffix ?? `_layer_${index + 1}`}`;
        return layerPlan(cube, geometryFor(cube), params, name2);
      });
      return { groupName: options.groupName, plans };
    });
    return prepareCreatedCubes(layers.flatMap((layer) => layer.plans), (tx) => {
      const created = [];
      const groups = [];
      for (const layer of layers) {
        const parents = /* @__PURE__ */ new Map();
        for (const plan of layer.plans) {
          const { source, worldPivot } = plan;
          let parent = root(source.parent);
          if (layer.groupName && !parents.has(parent)) {
            const group = tx.createGroup({ name: layer.groupName, origin: parent.origin?.slice() ?? [0, 0, 0], texture: parent.texture }, parent);
            parents.set(parent, group);
            groups.push({ uuid: group.uuid, name: group.name, parent: parent.uuid ?? null });
          }
          parent = parents.get(parent) ?? parent;
          const cube = createCube(tx, plan, parent);
          const actual = geometryFor(cube);
          requireNear(actual.worldPivot, worldPivot, "\u5C42\u53E0\u67A2\u8F74");
          verifyVertices(actual, geometryForSpec(plan.spec, source.parent).vertices, "\u5C42\u53E0\u89D2\u70B9");
          created.push({ ...summary(cube), source: source.uuid });
        }
      }
      return { created, groups };
    });
  }
  function trimEdges(cubes, args) {
    const selections = [];
    const unique2 = /* @__PURE__ */ new Set();
    const views2 = /* @__PURE__ */ new Map();
    function collect(cube, selector, faceId2) {
      if (!views2.has(cube)) {
        const geometry3 = geometryFor(cube);
        views2.set(cube, { geometry: geometry3, frame: frameFor(geometry3, cube.parent) });
      }
      const { geometry: geometry2, frame } = views2.get(cube);
      const onFace = faceId2 && findFeature(geometry2.faces, faceId2, "\u9762");
      const edges = selector !== void 0 ? [edgeFor(geometry2, selector)] : geometry2.edges.filter((edge) => edge.vertices.every((index) => onFace.vertices.includes(index)));
      for (const edge of edges) {
        const faces = geometry2.faces.filter((face2) => edge.vertices.every((index) => face2.vertices.includes(index)));
        const face = onFace || faces.find((item) => item.id === "down" || item.id === "up") || faces[0];
        if (!faces.includes(face)) fail("INVALID_EDGE", `\u8FB9 ${edge.id} \u4E0D\u5728 ${face.id} \u9762\u4E0A\u3002`);
        const key = `${cube.uuid}/${edge.id}/${face.id}`;
        if (!unique2.has(key)) selections.push({ cube, geometry: geometry2, frame, edge, face });
        unique2.add(key);
      }
    }
    const selectors = args.edges ?? (args.edge === void 0 ? null : [args.edge]);
    if (selectors) {
      for (const item of selectors) {
        if (typeof item === "object" && !Array.isArray(item)) {
          collect(resolveCube(item.cube), item.edge, item.face ?? args.face);
        } else {
          for (const cube of cubes) collect(cube, item, args.face);
        }
      }
    } else {
      for (const cube of cubes) collect(cube, void 0, args.face ?? "down");
    }
    return selections;
  }
  function trimPlan(entry, options, suffix) {
    const { cube, geometry: geometry2, frame, edge, face } = entry;
    const [first, second] = edge.vertices;
    const axis = Math.log2(first ^ second);
    const normalAxis = FACE_AXES2[face.id];
    const sideAxis = [0, 1, 2].find((index) => index !== normalAxis && index !== axis);
    const a = frame.points[first];
    const b = frame.points[second];
    if (a.distanceTo(b) < EPS) fail("INVALID_EDGE", `\u65B9\u5757 ${cube.name} \u7684\u8FB9 ${edge.id} \u957F\u5EA6\u4E3A\u96F6\u3002`);
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const normal = face.normal.clone().multiplyScalar(options.offset ?? 0);
    const origin = averageVertices(geometry2, edge.vertices).add(normal).applyMatrix4(frame.toLocal);
    const dimensions = [0, 1, 2].map((index) => index === axis ? a.distanceTo(b) : index === normalAxis ? options.thickness : options.width);
    const ranges = dimensions.map((value) => [-value / 2, value / 2]);
    const spec = extent({ ...cubeSpec(cube), name: `${cube.name}${suffix}_${edge.id}_${face.id}`, rotation: angles(frame.orientation) }, origin, ranges);
    appearance(spec, options);
    return {
      spec,
      source: cube,
      referenceCube: cube,
      uvParent: cube.parent,
      options,
      axis,
      edge: edge.id,
      face: face.id,
      halfWidth: dimensions[sideAxis] / 2,
      ends: [first, second].map((index) => ({
        point: geometry2.vertices[index],
        center: geometry2.vertices[index].clone().add(normal),
        localSide: frame.points[index].getComponent(axis) <= middle.getComponent(axis) ? "from" : "to"
      }))
    };
  }
  function joinTrims(plans) {
    const junctions = /* @__PURE__ */ new Map();
    for (const plan of plans) {
      for (const end of plan.ends) {
        const key = end.point.toArray().map((value) => Math.round(value / WORLD_TOLERANCE)).join(",");
        const connected = junctions.get(key) ?? [];
        connected.push({ plan, end });
        junctions.set(key, connected);
      }
    }
    const joints = [];
    for (const junction of junctions.values()) {
      if (junction.length < 2) continue;
      for (const { plan, end } of junction) plan.spec[end.localSide][plan.axis] += end.localSide === "from" ? -plan.halfWidth : plan.halfWidth;
      const { plan: first, end: start } = junction[0];
      for (const { end } of junction.slice(1)) {
        if (start.center.distanceTo(end.center) <= WORLD_TOLERANCE) continue;
        const toLocal = inverse(modelMatrix(first.source.parent));
        const a = start.center.clone().applyMatrix4(toLocal);
        const b = end.center.clone().applyMatrix4(toLocal);
        const direction = b.clone().sub(a);
        const rotation = new THREE.Quaternion().setFromUnitVectors(unit(first.axis), direction.clone().normalize());
        const half = first.spec.to.map((value, axis) => axis === first.axis ? direction.length() / 2 + first.halfWidth / 2 : (value - first.spec.from[axis]) / 2);
        const spec = extent(
          { ...first.spec, name: `${first.spec.name}_joint_${joints.length + 1}`, rotation: angles(rotation) },
          a.add(b).multiplyScalar(0.5),
          half.map((value) => [-value, value])
        );
        spec.faces = Object.fromEntries(Object.entries(first.spec.faces).map(([key, face]) => [key, { ...face, uv: face.uv?.slice() }]));
        joints.push({ ...first, spec, edge: null });
      }
    }
    return [...plans, ...joints];
  }
  function prepareTrim(args) {
    const selectors = args.edges;
    const explicit = selectors?.every((item) => typeof item === "object" && !Array.isArray(item));
    const cubes = explicit ? [] : selection(args.targets ?? args.source, args.includeChildren);
    const entries2 = trimEdges(cubes, args);
    const base = { width: 0.2, thickness: 0.1, ...args };
    const plans = (args.layers ?? [base]).flatMap((layer, index) => {
      const options = { ...base, ...layer };
      return joinTrims(entries2.map((entry) => trimPlan(entry, options, options.suffix ?? `_trim_${index + 1}`)));
    });
    return prepareCreatedCubes(plans, (tx) => {
      const created = plans.map((plan) => {
        const cube = createCube(tx, plan, plan.source.parent);
        const actual = geometryFor(cube);
        const expected = geometryForSpec(plan.spec, plan.source.parent);
        requireNear(actual.worldPivot, expected.worldPivot, "\u5305\u8FB9\u67A2\u8F74");
        verifyVertices(actual, expected.vertices, "\u5305\u8FB9\u89D2\u70B9");
        return { ...summary(cube), source: plan.source.uuid, edge: plan.edge, face: plan.face };
      });
      return { created };
    }, true);
  }
  function mirroredName(name2) {
    const swap = (word) => {
      const lower = word.toLowerCase();
      const other = { left: "right", right: "left", l: "r", r: "l" }[lower];
      if (word === word.toUpperCase()) return other.toUpperCase();
      if (word[0] === word[0].toUpperCase()) return other[0].toUpperCase() + other.slice(1);
      return other;
    };
    const prefix = name2.replace(/^(left|right)|^[LR](?=$|[_ .-])/i, swap);
    if (prefix !== name2) return prefix;
    const token = name2.replace(/(?<=[_ .-])(left|right|[lr])(?=$|[_ .-])/i, swap);
    if (token !== name2) return token;
    return name2.replace(/(?<=[a-z\d])(Left|Right)$|(?:LEFT|RIGHT)$/, swap);
  }
  function mirrorParent(parent, mapping2, axis) {
    if (!(parent instanceof Group)) return "root";
    const explicit = [parent.uuid, parent.name].find((key) => mapping2 && Object.hasOwn(mapping2, key));
    if (explicit !== void 0) return groupParent(mapping2[explicit]);
    if (axis !== 0) return parent;
    const destination = mirrorParent(parent.parent, mapping2, axis);
    const name2 = mirroredName(parent.name);
    if (name2 === parent.name && destination === root(parent.parent)) return parent;
    const matches2 = Group.all.filter((group) => root(group.parent) === destination && group.name.toLowerCase() === name2.toLowerCase());
    if (matches2.length !== 1) {
      fail(
        matches2.length ? "AMBIGUOUS_PARENT" : "MIRROR_PARENT_NOT_FOUND",
        `\u65E0\u6CD5\u786E\u5B9A\u9AA8\u9ABC ${parent.name} \u7684\u955C\u50CF\u7236\u7EA7 ${name2}\u3002\u8BF7\u4F7F\u7528 parent \u6216 parentMap \u6307\u5B9A\u3002`
      );
    }
    return matches2[0];
  }
  function groupParent(id) {
    if (id === "root") return id;
    const parent = resolveNode(id);
    if (!(parent instanceof Group)) fail("INVALID_PARENT", "\u76EE\u6807\u7236\u7EA7\u5FC5\u987B\u662F\u9AA8\u9ABC\u6216 root\u3002");
    return parent;
  }
  function mirrorRoots(args) {
    const bounds = args.region ?? args.bounds;
    const ids = args.targets ?? (args.source === void 0 ? void 0 : [args.source]);
    let nodes = ids?.length ? ids.map(resolveNode) : [...Cube.selected ?? [], ...Group.multi_selected ?? []];
    if (bounds) {
      const { min, max } = bounds;
      if (min.some((value, axis) => value > max[axis])) fail("INVALID_BOUNDS", "\u955C\u50CF\u533A\u57DF\u7684 min \u5FC5\u987B\u5C0F\u4E8E\u6216\u7B49\u4E8E max\u3002");
      const box = new THREE.Box3(vec2(min), vec2(max));
      const cubes = resolveCubes(ids, { includeChildren: args.includeChildren, all: !ids?.length });
      nodes = cubes.filter((cube) => geometryFor(cube).bounds.intersectsBox(box));
    }
    if (!nodes.length) fail("TARGET_NOT_FOUND", "\u8BF7\u9009\u62E9\u8981\u955C\u50CF\u7684\u65B9\u5757\u3001\u9AA8\u9ABC\u6216\u533A\u57DF\u3002");
    const selected = new Set(nodes);
    return [...selected].filter((node) => {
      if (args.includeChildren === false) return true;
      for (let parent = node.parent; parent instanceof Group; parent = parent.parent) {
        if (selected.has(parent)) return false;
      }
      return true;
    });
  }
  function mirrorFrame(sourceMatrix, destinationMatrix, reflection, axis) {
    const inverseDestination = inverse(destinationMatrix);
    const handedness = [1, 1, 1];
    handedness[axis] = -1;
    const matrix = inverseDestination.multiply(reflection).multiply(sourceMatrix).multiply(new THREE.Matrix4().makeScale(...handedness));
    const orientation2 = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const origin = new THREE.Vector3();
    matrix.decompose(origin, orientation2, scale);
    const recomposed = new THREE.Matrix4().compose(origin, orientation2, scale);
    if (matrix.elements.some((value, index) => Math.abs(value - recomposed.elements[index]) > WORLD_TOLERANCE)) {
      fail("UNREPRESENTABLE_TRANSFORM", "\u76EE\u6807\u9AA8\u9ABC\u7684\u7EC4\u5408\u53D8\u6362\u4F1A\u4EA7\u751F\u539F\u751F\u65B9\u5757\u65E0\u6CD5\u8868\u793A\u7684\u526A\u5207\u3002");
    }
    return { origin, orientation: orientation2, scale };
  }
  function reflectBounds(spec, axis) {
    const from = spec.from.slice();
    const to = spec.to.slice();
    const origin = spec.origin.slice();
    from[axis] = -spec.to[axis];
    to[axis] = -spec.from[axis];
    origin[axis] *= -1;
    return { ...spec, from, to, origin, rotation: spec.rotation.map((angle, index) => index === axis ? angle : -angle) };
  }
  function reflectedFaces(spec, axis) {
    const faces = {};
    for (const key of FACES) {
      const normal = FACE_AXES2[key];
      const other = normal === axis ? FACES.find((face2) => FACE_AXES2[face2] === normal && FACE_SIDES[face2] !== FACE_SIDES[key]) : key;
      const face = spec.faces[other];
      if (!face) continue;
      const flip = normal === 1 ? axis === 0 ? 0 : 1 : axis === 1 ? 1 : 0;
      const turn = ((face.rotation || 0) / 90 % 4 + 4) % 4;
      const uvAxis = (flip + turn) % 2;
      const uv = face.uv?.slice();
      if (uv) [uv[uvAxis], uv[uvAxis + 2]] = [uv[uvAxis + 2], uv[uvAxis]];
      faces[key] = { ...face, uv };
    }
    return { ...spec, faces, mirror_uv: spec.box_uv && axis === 0 ? !spec.mirror_uv : spec.mirror_uv };
  }
  function prepareMirror(args) {
    const axis = axisIndex(args.axis ?? "x");
    const distance = args.center ?? args.plane ?? 0;
    const flip = [1, 1, 1];
    flip[axis] = -1;
    const reflection = new THREE.Matrix4().makeScale(...flip).setPosition(unit(axis, distance * 2));
    const destination = args.parent === void 0 ? void 0 : groupParent(args.parent);
    const nativeFlip = typeof Cube.prototype.flip === "function";
    const boneRig = isRig();
    const plans = [];
    function visit(node, parent, toParent) {
      const name2 = axis === 0 ? mirroredName(node.name) : node.name;
      if (node instanceof Group) {
        const world = boneRig ? parentMatrix(node) : modelMatrix(node.parent).multiply(new THREE.Matrix4().makeTranslation(...node.origin));
        const { origin: origin2, orientation: orientation3, scale: scale2 } = mirrorFrame(world, toParent, reflection, axis);
        const spec2 = {
          name: name2,
          origin: origin2.toArray(),
          rotation: angles(orientation3),
          scale: scale2.toArray(),
          visibility: node.visibility,
          export: node.export,
          shade: node.shade,
          texture: node.texture
        };
        const pivot = new THREE.Vector3().setFromMatrixPosition(world).applyMatrix4(reflection);
        const reflectedAxes = boneRig ? flip.map((sign, index) => unit(index, sign).applyMatrix4(world).applyMatrix4(reflection)) : [];
        const plan = { node, parent, group: true, spec: spec2, worldPivot: pivot, reflectedAxes };
        plans.push(plan);
        if (args.includeChildren !== false) {
          const useAbsolute = node.getTypeBehavior?.("use_absolute_position") ?? true;
          const matrix = boneRig ? toParent.clone().multiply(new THREE.Matrix4().compose(origin2, orientation3, scale2)) : toParent;
          if (boneRig && useAbsolute) matrix.multiply(new THREE.Matrix4().makeTranslation(...spec2.origin.map((value) => -value)));
          for (const child of node.children) {
            if (child instanceof Cube || child instanceof Group) visit(child, plan, matrix);
            else fail("UNSUPPORTED_NODE", `\u9AA8\u9ABC ${node.name} \u5305\u542B\u4E0D\u53EF\u7528\u65B9\u5757\u955C\u50CF\u5904\u7406\u7684 ${child.type}\u3002`);
          }
        }
        return;
      }
      const geometry2 = geometryFor(node);
      const { origin, orientation: orientation2, scale } = mirrorFrame(geometry2.matrix, toParent, reflection, axis);
      const preserveShape = !node.rescale && scale.toArray().every((value) => Math.abs(value - 1) < EPS);
      const local = preserveShape ? [vec2(node.from).sub(vec2(node.origin)), vec2(node.to).sub(vec2(node.origin))] : [geometry2.localVertices[0].clone(), geometry2.localVertices[7].clone()];
      const ranges = [0, 1, 2].map((index) => {
        const a = local[index === axis ? 1 : 0].getComponent(index);
        const b = local[index === axis ? 0 : 1].getComponent(index);
        const factor = scale.getComponent(index) * (index === axis ? -1 : 1);
        return [a * factor, b * factor];
      });
      const geometrySpec = extent({ ...cubeSpec(node, { preserveShape }), name: name2, rotation: angles(orientation2) }, origin, ranges);
      const spec = nativeFlip ? reflectBounds(geometrySpec, axis) : reflectedFaces(geometrySpec, axis);
      const expected = geometry2.vertices.map((_, index) => geometry2.vertices[index ^ 1 << axis].clone().applyMatrix4(reflection));
      const wantsIndependent = args.uvPolicy ? args.uvPolicy.independent !== false : args.uvLayout === "independent" || args.inheritUVScale || args.uvDensity !== void 0;
      const referenceCube = wantsIndependent ? new Cube(reflectedFaces({
        ...cubeSpec(node, { preserveShape: true }),
        name: node.name,
        from: node.from.slice(),
        to: node.to.slice(),
        origin: node.origin.slice(),
        rotation: node.rotation.slice()
      }, axis)) : node;
      if (referenceCube !== node) referenceCube.parent = node.parent;
      plans.push({
        node,
        parent,
        spec,
        referenceCube,
        options: args,
        expected,
        uvParent: parent.spec ?? parent,
        worldPivot: geometry2.worldPivot.clone().applyMatrix4(reflection)
      });
    }
    for (const node of mirrorRoots(args)) {
      const parent = destination ?? mirrorParent(node.parent, args.parentMap, axis);
      visit(node, parent, modelMatrix(parent));
    }
    return prepareCreatedCubes(plans, (tx) => {
      const created = [];
      const groups = [];
      const objects = /* @__PURE__ */ new Map();
      let maxError = 0;
      for (const plan of plans) {
        const parent = objects.get(plan.parent) ?? plan.parent;
        if (plan.group) {
          const group = tx.createGroup(plan.spec, parent);
          objects.set(plan, group);
          const matrix = boneRig ? parentMatrix(group) : null;
          const actual2 = matrix ? new THREE.Vector3().setFromMatrixPosition(matrix) : vec2(group.origin).applyMatrix4(modelMatrix(parent));
          maxError = Math.max(maxError, requireNear(actual2, plan.worldPivot, "\u955C\u50CF\u9AA8\u9ABC\u67A2\u8F74"));
          for (const [index, expected] of plan.reflectedAxes.entries()) {
            maxError = Math.max(maxError, requireNear(unit(index).applyMatrix4(matrix), expected, "\u955C\u50CF\u9AA8\u9ABC\u8F74\u5411"));
          }
          groups.push({ uuid: group.uuid, name: group.name, parent: parent.uuid ?? null, source: plan.node.uuid });
          continue;
        }
        const cube = tx.createCube(plan.detached ?? plan.spec, parent);
        if (nativeFlip) {
          cube.flip(axis, 0, false);
          cube.name = plan.spec.name;
        }
        assertBounds(cube, cube.from, cube.to);
        const actual = geometryFor(cube);
        const error = Math.max(
          requireNear(actual.worldPivot, plan.worldPivot, "\u955C\u50CF\u67A2\u8F74"),
          verifyVertices(actual, plan.expected, "\u955C\u50CF\u89D2\u70B9")
        );
        maxError = Math.max(maxError, error);
        created.push({ ...summary(cube), source: plan.node.uuid, error });
      }
      return { axis: AXES[axis], center: distance, created, groups, maxError };
    });
  }
  var descriptions = {
    resize_from_anchor: ["\u4FDD\u6301\u951A\u70B9\u5355\u4FA7\u7F29\u653E", "\u6CBF\u65B9\u5757\u5C40\u90E8\u8F74\u6539\u53D8\u81EA\u7531\u7AEF\u5C3A\u5BF8\uFF0C\u4FDD\u7559\u539F\u67A2\u8F74\u548C\u6307\u5B9A\u951A\u70B9\uFF1B\u53EF\u4FDD\u6301\u73B0\u6709\u9762 UV \u50CF\u7D20\u5BC6\u5EA6\u3002"],
    adaptive_vertex_extrude: ["\u81EA\u9002\u5E94\u9876\u70B9\u5EF6\u5C55", "\u4EE5\u5B9E\u9645\u4E16\u754C\u9876\u70B9\u4E3A\u94F0\u94FE\u5EF6\u5C55\u72EC\u7ACB\u65B9\u5757\uFF0C\u7EE7\u627F\u622A\u9762\u53CA\u65CB\u8F6C\uFF0C\u652F\u6301\u5C40\u90E8\u8F6C\u89D2\u3001\u5C3A\u5BF8\u3001\u6536\u5C16\u548C\u91CD\u53E0\u3002"],
    create_bent_cube_chain: ["\u521B\u5EFA\u66F2\u6298\u65B9\u5757\u94FE", "\u4ECE\u73B0\u6709\u65B9\u5757\u8FDE\u7EED\u5EF6\u5C55\u591A\u4E2A\u53EF\u72EC\u7ACB\u53C2\u6570\u5316\u7684\u65B9\u5757\uFF0C\u9010\u6BB5\u9A8C\u8BC1\u4E16\u754C\u7A7A\u95F4\u63A5\u7F1D\u3002"],
    create_edge_trim: ["\u6CBF\u8FB9\u521B\u5EFA\u5305\u8FB9", "\u6CBF\u6307\u5B9A\u65B9\u5757\u8FB9\u6216\u7AEF\u9762\u7684\u8FB9\u754C\u751F\u6210\u72EC\u7ACB\u5305\u8FB9\uFF0C\u652F\u6301\u591A\u5C42\u504F\u79FB\u53CA\u8FDE\u7EED\u8F6C\u89D2\u3002"],
    create_layered_cubes: ["\u521B\u5EFA\u5C42\u53E0\u65B9\u5757", "\u6CBF\u5404\u6E90\u65B9\u5757\u5C40\u90E8\u6CD5\u7EBF\u590D\u5236\u4E00\u5C42\u6216\u591A\u5C42\uFF0C\u5141\u8BB8\u8C03\u6574\u5C3A\u5BF8\u3001\u6750\u8D28\u548C\u5206\u7EC4\u3002"],
    mirror_component: ["\u955C\u50CF\u5EFA\u6A21\u7EC4\u4EF6", "\u8DE8\u4E16\u754C\u8F74\u5E73\u9762\u955C\u50CF\u65B9\u5757\u3001\u9AA8\u9ABC\u6811\u6216\u7A7A\u95F4\u533A\u57DF\uFF0C\u5E76\u9A8C\u8BC1\u6240\u6709\u4E16\u754C\u89D2\u70B9\u3002"]
  };
  var modelingPreparers = {
    resize_from_anchor: prepareResize,
    adaptive_vertex_extrude: (args) => prepareExtrusions(args),
    create_bent_cube_chain: (args) => prepareExtrusions(args, args.segments),
    create_edge_trim: prepareTrim,
    create_layered_cubes: prepareLayered,
    mirror_component: prepareMirror
  };
  function modelingTools(z) {
    const number = z.number().finite();
    const vector2 = z.tuple([number, number, number]);
    const positive2 = number.positive();
    const nonnegative = number.nonnegative();
    const axis = z.union([z.enum(["x", "y", "z", "local_x", "local_y", "local_z"]), number.int().min(0).max(2)]);
    const sign = z.union([z.literal(-1), z.literal(1)]);
    const vertex = z.union([number.int().min(0).max(7), z.string().regex(/^v[0-7]$/), z.tuple([sign, sign, sign])]);
    const edge = z.union([number.int().min(0).max(11), z.string().regex(/^e(?:[0-9]|1[01])$/), z.tuple([vertex, vertex])]);
    const face = z.enum(FACES);
    const material = z.object({ texture: z.string().optional(), color: number.int().nonnegative().optional() });
    const project4 = projectParameters(z);
    const source = { source: z.string().optional(), id: z.string().optional() };
    const targetSet = { targets: z.array(z.string()).min(1).optional(), includeChildren: z.boolean().optional() };
    const finish2 = {
      texture: z.string().optional(),
      color: number.int().nonnegative().optional(),
      shade: z.boolean().optional(),
      material: material.optional()
    };
    const uv = {
      uvPolicy: uvStylePolicySchema(z).optional(),
      uvLayout: z.enum(["share", "independent"]).optional().describe("\u5171\u4EAB\u6E90\u9762\u7684\u56FE\u96C6\u533A\u57DF\uFF0C\u6216\u5206\u914D\u72EC\u7ACB\u533A\u57DF\u3002"),
      uvPadding: nonnegative.int().optional(),
      copyPixels: z.boolean().optional(),
      inheritUVScale: z.boolean().optional(),
      uvDensity: z.union([positive2, z.tuple([positive2, positive2])]).optional().describe("\u72EC\u7ACB UV \u7684\u7269\u7406\u50CF\u7D20\u5BC6\u5EA6\uFF0C\u6309\u9762\u6A2A\u5411\u3001\u7EB5\u5411\u7684\u6BCF\u6A21\u578B\u5355\u4F4D\u50CF\u7D20\u6570\u3002")
    };
    const segment = {
      vertex: vertex.optional(),
      corner: vertex.optional(),
      name: z.string().optional(),
      axis: z.union([axis, z.literal("auto")]).optional(),
      direction: z.union([z.enum(["outward", "inward", "positive", "negative", "+x", "-x", "+y", "-y", "+z", "-z"]), vector2]).optional(),
      invert: z.boolean().optional(),
      pivotMode: z.enum(["vertex", "face_center"]).optional(),
      pivotEdge: edge.optional(),
      length: positive2.optional(),
      width: positive2.optional(),
      thickness: positive2.optional(),
      taper: positive2.optional(),
      rotation: vector2.optional().describe("\u76F8\u5BF9\u4E0A\u4E00\u65B9\u5757\u7684\u5C40\u90E8\u6B27\u62C9\u8F6C\u89D2\uFF0C\u5355\u4F4D\u4E3A\u5EA6\u3002"),
      overlap: nonnegative.optional(),
      maxOverlap: nonnegative.optional(),
      lockVertex: z.boolean().optional().describe("\u542F\u7528\u65F6\u4E25\u683C\u9501\u5B9A\u5B9E\u9645\u5171\u7528\u9876\u70B9\uFF0C\u8981\u6C42\u96F6\u8F74\u5411\u91CD\u53E0\u3002"),
      ...finish2,
      ...uv
    };
    const trim = {
      width: positive2.optional(),
      thickness: positive2.optional(),
      offset: number.optional(),
      suffix: z.string().optional(),
      ...finish2,
      ...uv
    };
    const adjustment = {
      axis: axis.optional(),
      scale: z.union([positive2, z.tuple([positive2, positive2, positive2])]).optional(),
      size: z.tuple([nonnegative, nonnegative, nonnegative]).optional(),
      length: nonnegative.optional(),
      normal: z.union([face, vector2]).optional(),
      offset: number.optional(),
      ...finish2,
      ...uv
    };
    const layer = {
      ...adjustment,
      suffix: z.string().optional(),
      groupName: z.string().optional(),
      adjustments: z.array(z.object({ id: z.string(), name: z.string().optional(), ...adjustment })).optional()
    };
    const bounds = z.object({ min: vector2, max: vector2 });
    const schemas2 = {
      resize_from_anchor: {
        ...source,
        axis: axis.optional(),
        amount: number,
        anchor: z.discriminatedUnion("type", [
          z.object({ type: z.literal("vertex"), corner: vertex }),
          z.object({ type: z.literal("face"), face }),
          z.object({ type: z.literal("edge"), edge }),
          z.object({ type: z.literal("side"), side: z.enum(["from", "to"]) })
        ]).optional(),
        preserveUVScale: z.boolean().optional()
      },
      adaptive_vertex_extrude: { ...source, ...segment },
      create_bent_cube_chain: {
        ...source,
        name: z.string().optional(),
        vertex: vertex.optional(),
        corner: vertex.optional(),
        segmentDefaults: z.object(segment).optional(),
        segments: z.array(z.object(segment)).min(1)
      },
      create_edge_trim: {
        ...targetSet,
        source: z.string().optional(),
        edge: edge.optional(),
        face: face.optional(),
        edges: z.array(z.union([edge, z.object({ cube: z.string(), edge, face: face.optional() })])).min(1).optional(),
        ...trim,
        layers: z.array(z.object(trim)).min(1).optional()
      },
      create_layered_cubes: { ...targetSet, source: z.string().optional(), ...layer, layers: z.array(z.object(layer)).min(1).optional() },
      mirror_component: {
        ...targetSet,
        source: z.string().optional(),
        axis: axis.optional(),
        plane: number.optional(),
        center: number.optional(),
        region: bounds.optional(),
        bounds: bounds.optional(),
        parent: z.string().optional(),
        parentMap: z.record(z.string(), z.string()).optional(),
        ...uv
      }
    };
    return Object.entries(schemas2).map(([name2, schema]) => {
      const [label, description] = descriptions[name2];
      const parameters = z.object({ ...project4, ...schema });
      return { name: name2, description, parameters, execute(args = {}) {
        const input = parameters.parse(args);
        checkProject({ ...input, modes: ["edit"] });
        const { apply, ...scope } = modelingPreparers[name2](input);
        return runTransaction(label, {
          ...scope,
          projectId: input.projectId,
          expectedRevision: input.expectedRevision,
          operation: { type: name2, ...input }
        }, apply);
      } };
    });
  }

  // src/batch.js
  function findParent(id) {
    if (!id || id === "root") return "root";
    const parent = resolveNode(id);
    if (!(parent instanceof Group)) throw modelError("INVALID_PARENT", `${id} \u4E0D\u662F\u9AA8\u9ABC\u3002`);
    return parent;
  }
  function batchPrimitives(z) {
    const number = z.number().finite();
    const vector2 = z.tuple([number, number, number]);
    const guard = projectParameters(z);
    return {
      create_cube: {
        parameters: z.object({
          ...guard,
          name: z.string().min(1).max(128),
          from: vector2,
          to: vector2,
          origin: vector2.optional(),
          rotation: vector2.optional(),
          inflate: number.optional(),
          parent: z.string().optional()
        }),
        prepare({ parent, projectId, expectedRevision, ...spec }) {
          const group = findParent(parent);
          const prepared2 = new Cube(spec);
          assertBounds(prepared2, prepared2.from, prepared2.to);
          return { apply: (tx) => {
            const cube = tx.createCube(prepared2, group);
            return { created: [{ uuid: cube.uuid, name: cube.name }] };
          } };
        }
      },
      update_cube: {
        parameters: z.object({
          ...guard,
          id: z.string(),
          from: vector2.optional(),
          to: vector2.optional(),
          origin: vector2.optional(),
          rotation: vector2.optional(),
          inflate: number.optional(),
          faceUv: z.object({ face: z.enum(["north", "east", "south", "west", "up", "down"]), uv: z.tuple([number, number, number, number]) }).optional()
        }),
        prepare({ id, faceUv, projectId, expectedRevision, ...changes2 }) {
          const cube = resolveCube(id);
          if (faceUv && cube.box_uv) throw modelError("PER_FACE_UV_REQUIRED", "\u9010\u9762 UV \u4FEE\u6539\u9700\u8981\u5173\u95ED Box UV\u3002");
          if (!faceUv && !Object.keys(changes2).length) throw modelError("EMPTY_EDIT", "\u8BF7\u6307\u5B9A\u9700\u8981\u4FEE\u6539\u7684\u65B9\u5757\u5C5E\u6027\u3002");
          const proposed = Object.assign(Object.create(Object.getPrototypeOf(cube)), cube, changes2);
          assertBounds(proposed, proposed.from, proposed.to);
          return { apply: () => {
            cube.extend(changes2);
            if (faceUv) cube.faces[faceUv.face].uv = [...faceUv.uv];
            cube.preview_controller.updateAll(cube);
            return { updated: [{ uuid: cube.uuid, name: cube.name }] };
          } };
        }
      },
      create_group: {
        parameters: z.object({ ...guard, name: z.string().min(1).max(128), origin: vector2.optional(), rotation: vector2.optional(), parent: z.string().optional() }),
        prepare({ parent, projectId, expectedRevision, ...spec }) {
          const group = findParent(parent);
          return { apply: (tx) => {
            const created = tx.createGroup(spec, group);
            return { created: [{ uuid: created.uuid, name: created.name }] };
          } };
        }
      },
      delete_node: {
        parameters: z.object({ ...guard, id: z.string() }),
        prepare({ id }) {
          const node = resolveNode(id);
          return { apply: (tx) => {
            tx.remove(node);
            return { deleted: [{ uuid: node.uuid, name: node.name }] };
          } };
        }
      },
      reparent_node: {
        parameters: z.object({ ...guard, id: z.string(), parent: z.string() }),
        prepare({ id, parent }) {
          const node = resolveNode(id);
          const group = findParent(parent);
          return { apply: (tx) => {
            tx.reparent(node, group);
            return { updated: [{ uuid: node.uuid, parent: group.uuid ?? null }] };
          } };
        }
      }
    };
  }
  function mapReferences(value, read) {
    if (!value || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map((item) => mapReferences(item, read));
    if (Object.hasOwn(value, "ref")) {
      if (typeof value.ref !== "string" || value.path !== void 0 && typeof value.path !== "string" || Object.keys(value).some((key) => key !== "ref" && key !== "path")) {
        throw modelError("INVALID_REFERENCE", "\u6B65\u9AA4\u5F15\u7528\u5FC5\u987B\u4F7F\u7528 {ref, path?}\u3002");
      }
      return read(value.ref, value.path);
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapReferences(item, read)]));
  }
  function parseStep(definition, args, index) {
    const parsed = definition.parameters.safeParse(args);
    if (!parsed.success) throw modelError("INVALID_OPERATION_PARAMETERS", `\u7B2C ${index + 1} \u6B65\u7684\u53C2\u6570\u65E0\u6548\u3002`, parsed.error.issues);
    return parsed.data;
  }
  function preflight(operations, definitions) {
    const previousKeys = /* @__PURE__ */ new Set();
    return operations.map(({ type, key, args, ...fields2 }, index) => {
      const definition = definitions.get(type);
      if (!definition) throw modelError("UNSUPPORTED_OPERATION", `\u7B2C ${index + 1} \u6B65 ${type} \u65E0\u6CD5\u52A0\u5165\u539F\u5B50\u6279\u91CF\u3002`);
      if (key && previousKeys.has(key)) throw modelError("DUPLICATE_OPERATION_KEY", `\u6B65\u9AA4\u6807\u8BC6 ${key} \u91CD\u590D\u3002`);
      if (args && Object.keys(fields2).length) {
        throw modelError("INVALID_OPERATION_PARAMETERS", `\u7B2C ${index + 1} \u6B65\u8BF7\u7EDF\u4E00\u4F7F\u7528 args \u6216\u5185\u8054\u53C2\u6570\u3002`);
      }
      const raw = args || fields2;
      let hasReferences = false;
      mapReferences(raw, (ref) => {
        if (!previousKeys.has(ref)) throw modelError("INVALID_REFERENCE", `\u7B2C ${index + 1} \u6B65\u5F15\u7528\u4E86\u4E0D\u5B58\u5728\u6216\u5C1A\u672A\u6267\u884C\u7684\u6B65\u9AA4 ${ref}\u3002`);
        hasReferences = true;
      });
      if (key) previousKeys.add(key);
      const parsed = hasReferences ? void 0 : parseStep(definition, raw, index);
      if (parsed && (parsed.projectId !== void 0 || parsed.expectedRevision !== void 0)) checkProject(parsed);
      return { type, key, definition, raw, parsed };
    });
  }
  function resultReference(results, key, path = "") {
    let item = results.get(key);
    for (const part of path ? path.split(".") : []) {
      if (item == null || !Object.hasOwn(item, part)) throw modelError("INVALID_REFERENCE_PATH", `\u6B65\u9AA4 ${key} \u6CA1\u6709\u8FD4\u56DE ${path}\u3002`);
      item = item[part];
    }
    return item;
  }
  function usesIndependentUv(options) {
    return options.uvPolicy && options.uvPolicy.independent !== false || options.uvLayout === "independent" || options.inheritUVScale || options.uvDensity !== void 0 || options.segmentDefaults && usesIndependentUv(options.segmentDefaults) || [options.segments, options.layers, options.adjustments].some((items) => items?.some(usesIndependentUv));
  }
  function needsBitmap({ type, parsed }) {
    if (type === "apply_gap_candidate" || type === "assign_uv_inherit_density") return true;
    if (!["adaptive_vertex_extrude", "create_bent_cube_chain", "create_edge_trim", "create_layered_cubes", "mirror_component"].includes(type)) return false;
    return !parsed || usesIndependentUv(parsed);
  }
  function batchTools(z, tools, preparers) {
    const definitions = new Map(Object.entries(batchPrimitives(z)));
    for (const tool of tools) {
      if (Object.hasOwn(preparers, tool.name)) definitions.set(tool.name, { parameters: tool.parameters, prepare: preparers[tool.name] });
    }
    return [{
      name: "apply_model_operations",
      description: `\u987A\u5E8F\u63D0\u4EA4\u591A\u4E2A\u5EFA\u6A21\u7F16\u8F91\uFF0C\u5931\u8D25\u65F6\u539F\u751F\u56DE\u6EDA\uFF0C\u6210\u529F\u540E\u53EA\u6709\u4E00\u6761\u64A4\u9500\u3002\u652F\u6301 ${[...definitions.keys()].join("\u3001")}\u3002`,
      parameters: z.object({
        ...projectParameters(z),
        undoLabel: z.string().min(1).max(120).optional(),
        operations: z.array(z.object({
          type: z.string(),
          key: z.string().min(1).max(80).optional(),
          args: z.record(z.string(), z.unknown()).optional()
        }).passthrough()).min(1).max(64).describe('\u652F\u6301\u5185\u8054\u53C2\u6570\u6216 args \u5BF9\u8C61\u3002\u5F15\u7528\u4E4B\u524D\u64CD\u4F5C\u7684\u7ED3\u679C\u53EF\u7528 {ref:"step",path:"created.0.uuid"}\u3002')
      }),
      execute(args) {
        const state = checkProject({ ...args, modes: ["edit"] });
        const steps = preflight(args.operations, definitions);
        const bitmap = steps.some(needsBitmap);
        const animations = steps.some((step) => step.type === "delete_node") ? globalThis.Animator?.animations : void 0;
        const edited = runTransaction(args.undoLabel || "YSM \u6279\u91CF\u5EFA\u6A21", {
          projectId: state.projectId,
          expectedRevision: state.revision,
          outliner: true,
          elements: [...Outliner.elements],
          groups: [...Group.all],
          animations,
          ...bitmap ? { textures: [...Texture.all], bitmap, uv_mode: true } : {},
          operation: { type: "apply_model_operations", operations: args.operations }
        }, (tx) => {
          const references2 = /* @__PURE__ */ new Map();
          return steps.map(({ type, key, definition, raw, parsed }, index) => {
            try {
              const values = parsed ?? parseStep(definition, mapReferences(raw, (ref, path) => resultReference(references2, ref, path)), index);
              if (values.projectId !== void 0 || values.expectedRevision !== void 0) checkProject(values);
              const plan = definition.prepare(values);
              if (!plan || plan.ok === false || typeof plan.apply !== "function") {
                throw modelError(plan?.code || "OPERATION_PREPARE_FAILED", plan?.error || "\u65E0\u6CD5\u4E3A\u64CD\u4F5C\u51C6\u5907\u7F16\u8F91\u3002", plan);
              }
              const result = plan.apply(tx);
              if (result?.then) throw modelError("ASYNC_TRANSACTION", "\u6279\u91CF\u7F16\u8F91\u4E0D\u652F\u6301\u5F02\u6B65\u64CD\u4F5C\u3002");
              if (result?.ok === false) throw modelError(result.code || "EDIT_FAILED", result.error || "\u64CD\u4F5C\u5931\u8D25\u3002", result);
              if (key) references2.set(key, result);
              return { type, ...key ? { key } : {}, result };
            } catch (error) {
              throw modelError(error.code || "EDIT_FAILED", `\u7B2C ${index + 1} \u6B65 ${type} \u5931\u8D25\u3002${error.message}`, error.details);
            }
          });
        });
        return { ok: true, ...projectState(), operations: edited };
      }
    }];
  }

  // src/recording-compact.js
  var CHECKPOINT_INTERVAL = 24;
  var isObject = (value) => value !== null && typeof value === "object";
  var owns = (object, key) => Object.hasOwn(object, key);
  var set = (object, key, value) => Object.defineProperty(object, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
  var sameItem = (a, b) => a === b || typeof a?.uuid === "string" && a.uuid === b?.uuid;
  function modelEdits(before, after) {
    const edits = [];
    const path = [];
    function visit(a, b) {
      if (a === b) return a;
      const start = edits.length;
      if (Array.isArray(a) && Array.isArray(b)) {
        let compare2 = function(i, j) {
          path.push(i);
          next[j] = visit(a[i], b[j]);
          path.pop();
        };
        const next = b.slice();
        if (a.length === b.length) {
          for (let i = 0; i < a.length; i++) compare2(i, i);
        } else {
          let prefix = 0;
          let suffix = 0;
          const shortest = Math.min(a.length, b.length);
          while (prefix < shortest && sameItem(a[prefix], b[prefix])) {
            compare2(prefix, prefix);
            prefix++;
          }
          while (prefix + suffix < shortest && sameItem(a.at(-1 - suffix), b.at(-1 - suffix))) {
            suffix++;
            compare2(a.length - suffix, b.length - suffix);
          }
          edits.push({
            op: "splice",
            path: path.slice(),
            start: prefix,
            remove: a.length - prefix - suffix,
            items: next.slice(prefix, b.length - suffix)
          });
        }
        return edits.length === start ? a : next;
      }
      if (isObject(a) && isObject(b) && !Array.isArray(a) && !Array.isArray(b)) {
        for (const key of Object.keys(a)) {
          if (!owns(b, key)) edits.push({ op: "remove", path: [...path, key] });
        }
        for (const key of Object.keys(b)) {
          path.push(key);
          b[key] = visit(owns(a, key) ? a[key] : void 0, b[key]);
          path.pop();
        }
        return edits.length === start ? a : b;
      }
      edits.push({ op: "set", path: path.slice(), value: b });
      return b;
    }
    return { model: visit(before, after), edits };
  }
  function applyModelEdits(model, edits) {
    const invalid2 = () => new Error("\u5F55\u5236\u589E\u91CF\u5305\u542B\u65E0\u6548\u7684\u6A21\u578B\u8DEF\u5F84\u6216\u64CD\u4F5C\u3002");
    if (!Array.isArray(edits) || !isObject(model)) throw invalid2();
    if (!edits.length) return model;
    const copies = /* @__PURE__ */ new WeakSet();
    function copy(target) {
      if (copies.has(target)) return target;
      const result2 = Array.isArray(target) ? target.slice() : { ...target };
      copies.add(result2);
      return result2;
    }
    const result = copy(model);
    for (const { op, path, value, start, remove, items } of edits) {
      if (!Array.isArray(path) || !path.length) throw invalid2();
      const limit2 = op === "splice" ? path.length : path.length - 1;
      let target = result;
      for (let i = 0; i < limit2; i++) {
        const part = path[i];
        if (!owns(target, part) || !isObject(target[part])) throw invalid2();
        const child = copy(target[part]);
        set(target, part, child);
        target = child;
      }
      if (op === "splice") {
        if (!Array.isArray(target) || !Number.isSafeInteger(start) || start < 0 || start > target.length || !Number.isSafeInteger(remove) || remove < 0 || start + remove > target.length || !Array.isArray(items)) throw invalid2();
        target.splice(start, remove, ...items);
        continue;
      }
      const key = path.at(-1);
      if (Array.isArray(target) && (!Number.isSafeInteger(key) || key < 0 || key >= target.length)) throw invalid2();
      if (op === "set" && value !== void 0) set(target, key, value);
      else if (op === "remove" && !Array.isArray(target) && owns(target, key)) delete target[key];
      else throw invalid2();
    }
    return result;
  }
  function modelChecksums() {
    const objects = /* @__PURE__ */ new WeakMap();
    let bitmapHashes = /* @__PURE__ */ new Map();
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
        if (bitmapHashes.size >= 16) bitmapHashes = /* @__PURE__ */ new Map();
        bitmapHashes.set(value, pair);
      }
      return pair;
    }
    function hash(value) {
      if (!isObject(value)) return text(typeof value === "string" ? `s${value}` : String(value));
      const cached = objects.get(value);
      if (cached) return cached;
      const list = Array.isArray(value);
      let left = list ? 5 : 17;
      let right = list ? 11 : 31;
      function add2([a, b]) {
        left = Math.imul(left ^ a, 16777619);
        right = Math.imul(right, 33) ^ b;
      }
      if (list) for (const item of value) add2(hash(item));
      else for (const key of Object.keys(value).sort()) {
        add2(text(key));
        add2(hash(value[key]));
      }
      const pair = [left, right];
      objects.set(value, pair);
      return pair;
    }
    return (model) => hash(model).map((bit) => (bit >>> 0).toString(16).padStart(8, "0")).join("");
  }
  function readCheckpoint(read, file) {
    const deltas = [];
    while (/^checkpoints\/[1-9]\d*\.json$/.test(file)) {
      const { base, edits } = JSON.parse(read(file));
      const next = /^checkpoints\/(\d+)\.(?:bbmodel|json)$/.exec(base);
      const index = Number(file.match(/\d+/)[0]);
      if (deltas.length >= CHECKPOINT_INTERVAL || base !== "initial.bbmodel" && (!next || Number(next[1]) >= index)) {
        throw new Error("\u5F55\u5236\u589E\u91CF\u7684\u68C0\u67E5\u70B9\u94FE\u65E0\u6548\u3002");
      }
      deltas.push(edits);
      file = base;
    }
    if (!/^(?:(?:initial|final)\.bbmodel|checkpoints\/\d+\.bbmodel)$/.test(file)) throw new Error("\u5F55\u5236\u68C0\u67E5\u70B9\u8DEF\u5F84\u65E0\u6548\u3002");
    let model = JSON.parse(read(file));
    for (const edits of deltas.reverse()) model = applyModelEdits(model, edits);
    return model;
  }

  // src/recording-replay.js
  var semanticTypes = /* @__PURE__ */ new Set(["resize_from_anchor", "adaptive_vertex_extrude", "create_bent_cube_chain"]);
  var schemas = new Map(modelingTools(external_exports).filter((tool) => semanticTypes.has(tool.name)).map((tool) => [tool.name, tool.parameters]));
  function semanticEvidence(row, event, exactEntry) {
    if (event.replayOrigin !== "ysm_modeling" || !exactEntry) return { reason: "verified_tool_event_missing" };
    const schema = schemas.get(row.operation);
    if (!schema) return { reason: "unsupported_semantic_operation" };
    const parsed = schema.safeParse(row.parameters);
    if (!parsed.success) return { reason: "invalid_semantic_parameters", fields: parsed.error.issues.map((issue) => issue.path.join(".")) };
    const { id, source, projectId, expectedRevision, ...args } = parsed.data;
    const selected = row.before.selected || [];
    const target = source || id || selected.length === 1 && selected[0];
    if (!target) return { reason: "semantic_source_missing" };
    const created = Object.keys(row.after.nodes).filter((uuid) => !owns2(row.before.nodes, uuid));
    const expected = row.operation === "resize_from_anchor" ? 0 : row.operation === "adaptive_vertex_extrude" ? 1 : args.segments.length;
    if (created.length !== expected || created.some((uuid) => row.after.nodes[uuid].type !== "cube")) {
      return { reason: "semantic_created_ids_incomplete", expected, created };
    }
    return { method: "tool_parameters", args: { ...args, source: target }, created };
  }
  function runSemanticOperation(row) {
    const schema = schemas.get(row.operation);
    if (!schema || row.semantic?.method !== "tool_parameters") throw new Error("\u7F3A\u5C11\u53D7\u652F\u6301\u7684\u5EFA\u6A21\u53C2\u6570\u3002");
    const { projectId, expectedRevision, ...args } = schema.parse(row.semantic.args);
    const { apply, ...scope } = modelingPreparers[row.operation](args);
    const created = row.semantic.created;
    let index = 0;
    return runTransaction(row.undoLabel || row.operation, scope, (tx) => {
      const result = apply({ ...tx, createCube(spec, parent) {
        const uuid = created[index++];
        if (!uuid || globalThis.Cube.all.some((cube2) => cube2.uuid === uuid) || globalThis.Group.all.some((group) => group.uuid === uuid)) {
          throw new Error("\u5F55\u5236\u4E2D\u521B\u5EFA\u7684\u65B9\u5757 UUID \u7F3A\u5931\u6216\u91CD\u590D\u3002");
        }
        const cube = spec instanceof globalThis.Cube ? spec : new globalThis.Cube(spec, uuid);
        if (cube.uuid !== uuid) cube.uuid = uuid;
        return tx.createCube(cube, parent);
      } });
      if (index !== created.length) throw new Error("\u5B9E\u9645\u521B\u5EFA\u6570\u91CF\u4E0E\u5F55\u5236\u4E0D\u4E00\u81F4\u3002");
      return result;
    });
  }
  var fields = { elements: "elements", groups: "groups", outliner: "outliner", resolution: "uv_mode", meta: "uv_mode" };
  var nativeFields = [...new Set(Object.values(fields))];
  var owns2 = (object, key) => Object.hasOwn(object, key);
  var isObject2 = (value) => Boolean(value) && !Array.isArray(value) && typeof value === "object";
  var nodeId = (value) => typeof value?.uuid === "string" && value.uuid;
  var clone = (value) => JSON.parse(JSON.stringify(value));
  function supplied(save2, field) {
    return field === "outliner" || field === "groups" ? Array.isArray(save2[field]) : isObject2(save2[field]);
  }
  function affectedIds(before, after, key) {
    if (!Array.isArray(before[key]) || !Array.isArray(after[key]) || !before[key].every(nodeId) || !after[key].every(nodeId)) return;
    const previous = new Map(before[key].map((node) => [node.uuid, node]));
    const current = new Map(after[key].map((node) => [node.uuid, node]));
    if (previous.size !== before[key].length || current.size !== after[key].length) return;
    return {
      before: [...previous.keys()].filter((id) => previous.get(id) !== current.get(id)),
      after: [...current.keys()].filter((id) => previous.get(id) !== current.get(id))
    };
  }
  function buildReplayOperation(before, after, edits, entry) {
    if (!edits.length) return { reason: "no_model_change" };
    if (entry?.type !== "edit" || !isObject2(entry.before) || !isObject2(entry.post)) return { reason: "native_undo_missing" };
    const keys = [...new Set(edits.map((edit) => edit.path[0]))];
    const unsupported = edits.filter(({ path }) => !owns2(fields, path[0]) || path[0] === "meta" && path[1] !== "box_uv");
    if (unsupported.length) return { reason: "unsupported_model_fields", fields: [...new Set(unsupported.map(({ path }) => path.filter((key) => typeof key === "string").join(".")))] };
    const missing = [];
    const affected = /* @__PURE__ */ new Map();
    for (const key of new Set(keys.map((key2) => fields[key2]))) {
      if (!supplied(entry.before, key) || !supplied(entry.post, key)) {
        missing.push({ aspect: key });
        continue;
      }
      if (key !== "elements" && key !== "groups") continue;
      const ids = affectedIds(before, after, key);
      if (!ids) {
        missing.push({ aspect: key });
        continue;
      }
      affected.set(key, /* @__PURE__ */ new Set([...ids.before, ...ids.after]));
      for (const [phase, save2] of [["before", entry.before], ["after", entry.post]]) {
        const recorded = key === "groups" ? new Set(save2[key].map(nodeId)) : new Set(Object.keys(save2[key]));
        const absent = ids[phase].filter((id) => !recorded.has(id));
        if (absent.length) missing.push({ aspect: key, phase, ids: absent });
      }
    }
    if (missing.length) return { reason: "native_undo_scope_incomplete", missing };
    const aspects = nativeFields.filter((field) => keys.some((key) => fields[key] === field));
    function data(save2) {
      const result = {};
      for (const key of aspects) {
        const ids = affected.get(key);
        if (!ids) result[key] = save2[key];
        else if (key === "groups") result.groups = save2.groups.filter((node) => ids.has(node.uuid));
        else result.elements = Object.fromEntries(Object.entries(save2.elements).filter(([uuid]) => ids.has(uuid)));
      }
      return clone(result);
    }
    return { program: { before: data(entry.before), after: data(entry.post), edits } };
  }
  function stepEvidence(row) {
    return { step: row.step, operationId: row.id, operation: row.operation, source: row.source };
  }

  // src/recording.js
  var VERSION = 2;
  var MARKS = {
    correct: "\u6B63\u786E\u793A\u8303",
    mistake: "\u9519\u8BEF\u793A\u8303",
    repair: "\u9519\u8BEF\u4FEE\u590D",
    technique: "\u91CD\u8981\u6280\u5DE7",
    caution: "\u6CE8\u610F\u4E8B\u9879",
    artistic: "\u827A\u672F\u5224\u65AD",
    parameter: "\u53C2\u6570\u8BF4\u660E",
    note: "\u6587\u5B57\u8BF4\u660E"
  };
  var VIEWS = ["view", "north", "south", "west", "east", "top", "bottom"];
  var OPERATIONS = new Map(Object.entries({
    "\u9876\u70B9\u67A2\u8F74\u5EF6\u4F38\u65B9\u5757": "vertex_pivot_extrude",
    "\u66F2\u6298\u5EF6\u4F38\u65B9\u5757": "kink_extrude",
    "\u5438\u9644\u65CB\u8F6C\u67A2\u8F74\u5230\u9876\u70B9": "snap_pivot_to_vertex",
    "\u4E00\u952E\u6362\u8272": "replace_color",
    "\u70D8\u7119\u65B9\u5757\u73AF\u5883\u5149\u906E\u853D": "bake_ao",
    "\u590D\u5236\u5143\u7D20\u5E76\u5206\u914D\u65B0 uv": "duplicate_with_new_uv",
    "\u4E3A\u9009\u4E2D\u5143\u7D20\u5206\u914D\u65B0 uv": "assign_uv",
    "z \u8F74\u4F4D\u7F6E\u5FAE\u8C03": "move",
    "\u5272\u8865\uFF1A\u8865\u5757": "polygon_gap_fill",
    "add cube": "create_cube",
    "add group": "create_group",
    "delete group": "delete_group",
    "duplicate selection": "duplicate",
    "duplicate group": "duplicate_group",
    "duplicate elements": "duplicate",
    "paste elements": "paste",
    "move elements in outliner": "reorder_outliner",
    "resize": "resize",
    "move selection": "move",
    "rotate selection": "rotate",
    "rotate elements": "rotate",
    "move pivot": "change_pivot",
    "change pivot point": "change_pivot",
    "applied mirror modeling": "mirror",
    "auto uv": "auto_uv",
    "update auto uv": "auto_uv",
    "resize uv": "resize_uv",
    "rotate uv": "rotate_uv",
    "rotate uv left": "rotate_uv",
    "rotate uv right": "rotate_uv",
    "flip uv": "mirror_uv",
    "mirror uv": "mirror_uv",
    "paste uv": "paste_uv",
    "change uv size": "resize_uv",
    "change project uv settings": "texture_resolution",
    "changed project resolution": "texture_resolution",
    "resize texture": "resize_texture",
    "paint texture": "paint_texture",
    "paste into texture": "paste_texture",
    "add image as layer": "add_layer"
  }));
  var storage;
  var session;
  var unload;
  var panel;
  var replay;
  var replayTimer;
  var replayBusy = false;
  var clone2 = (value) => value == null ? value : JSON.parse(JSON.stringify(value));
  var array = (value) => value?.toArray?.() ?? (value?.length != null ? Array.from(value) : void 0);
  var equal = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  var project = () => globalThis.Project || null;
  var undoSystem = () => project()?.undo || globalThis.Undo;
  var makeId = () => globalThis.crypto.randomUUID();
  var errorText = (error) => error?.message || String(error);
  function localData({ interactive = false } = {}) {
    if (storage) return storage;
    const scopedRequire = typeof requireNativeModule === "function" ? requireNativeModule : typeof __require === "function" ? __require : void 0;
    const base = globalThis.SystemInfo?.user_data_directory;
    if (!base || !scopedRequire) throw new Error("\u9700\u8981 Blockbench \u684C\u9762\u7248\u7684\u672C\u5730\u6570\u636E\u76EE\u5F55\u3002");
    const path = scopedRequire("path");
    const root2 = path.join(base, "ysm-modeling");
    const fs = scopedRequire("fs", {
      scope: root2,
      show_permission_dialog: interactive,
      message: "\u5728 Blockbench \u6570\u636E\u76EE\u5F55\u672C\u5730\u4FDD\u5B58\u5EFA\u6A21\u5F55\u5236\u548C\u77E5\u8BC6\u6761\u76EE\u3002"
    });
    if (!fs) throw modelError(
      "LOCAL_STORAGE_PERMISSION_REQUIRED",
      "\u8BF7\u5728 Blockbench \u6253\u5F00\u300C\u5DE5\u5177 \u2192 YSM \u5EFA\u6A21\u6559\u5B66\u5F55\u5236\u300D\uFF0C\u70B9\u51FB\u300C\u6388\u6743\u672C\u5730\u5B58\u50A8\u300D\u5E76\u5141\u8BB8\u8BBF\u95EE\uFF0C\u7136\u540E\u91CD\u8BD5\u3002"
    );
    return storage = { fs, path, root: root2 };
  }
  function ensureRecordingStorage({ interactive = false } = {}) {
    return localData({ interactive });
  }
  function writeLocalFile(file, value, encoding = "utf8") {
    const { fs } = localData();
    const temporary = `${file}.${makeId()}.tmp`;
    try {
      fs.writeFileSync(temporary, value, encoding);
      fs.renameSync(temporary, file);
    } catch (error) {
      if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
      throw error;
    }
  }
  function recordingDir(id) {
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id ?? "")) throw new Error("\u5F55\u5236 ID \u65E0\u6548\u3002");
    const { root: root2, path } = localData();
    return path.join(root2, "recordings", id);
  }
  function notify(error) {
    globalThis.Blockbench?.showQuickMessage?.(errorText(error), 4e3);
    console.warn("[ysm-modeling]", error);
  }
  function stateContext(preview2 = globalThis.Preview?.selected) {
    const current = project();
    const camera = preview2?.camera;
    return {
      ...projectState(),
      tool: globalThis.Toolbox?.selected?.id ?? current.tool ?? null,
      selected: [...current.selected_elements || [], ...current.selected_groups || []].map((node) => node.uuid),
      camera: camera && {
        id: preview2.id,
        position: array(camera.position),
        target: array(preview2.controls?.target),
        quaternion: array(camera.quaternion),
        orthographic: preview2.isOrtho,
        zoom: camera.zoom,
        fov: camera.fov
      }
    };
  }
  function compileModel() {
    const codec = globalThis.Codecs?.project;
    if (!codec?.compile) throw new Error("Blockbench \u7684 bbmodel \u7F16\u8BD1\u5668\u4E0D\u53EF\u7528\u3002");
    const model = clone2(codec.compile({ raw: true, backup: true, bitmaps: true, absolute_paths: false, history: false, editor_state: false }));
    function stripOutlinerUI(tree) {
      for (const node of tree || []) {
        if (typeof node !== "object" || !node) continue;
        delete node.isOpen;
        stripOutlinerUI(node.children);
      }
    }
    stripOutlinerUI(model.outliner);
    for (const group of model.groups || []) delete group.isOpen;
    for (const texture of model.textures || []) {
      delete texture.path;
      delete texture.relative_path;
      delete texture.saved;
    }
    return model;
  }
  function snapshot(active3) {
    const previous = active3.current;
    const compiled = compileModel();
    const { model, edits } = previous ? modelEdits(previous.model, compiled) : { model: compiled, edits: [] };
    const nodes = /* @__PURE__ */ Object.create(null);
    const scene = project().model_3d;
    scene?.updateWorldMatrix?.(true, false);
    const context2 = stateContext();
    const sceneState = [
      context2.mode,
      globalThis.Modes?.animate,
      globalThis.Modes?.display,
      globalThis.Format?.id,
      array(scene?.matrixWorld?.elements)
    ];
    const sameScene = equal(previous?.sceneState, sceneState);
    const groups = new Map((model.groups || []).map((node) => [node.uuid, node]));
    const elements = new Map((model.elements || []).map((node) => [node.uuid, node]));
    const frames = /* @__PURE__ */ new Map();
    function groupFrame(group) {
      if (!group?.uuid) return null;
      if (frames.has(group.uuid)) return frames.get(group.uuid);
      const parent = groupFrame(group.parent);
      const record = groups.get(group.uuid);
      const last = previous?.frames.get(group.uuid);
      const frame = sameScene && record && last?.record === record && last.parent === parent ? last : { record, parent };
      frames.set(group.uuid, frame);
      return frame;
    }
    for (const group of project().groups || []) {
      const frame = groupFrame(group);
      if (frame === previous?.frames.get(group.uuid)) {
        nodes[group.uuid] = previous.nodes[group.uuid];
        continue;
      }
      const mesh = group.mesh;
      mesh?.updateWorldMatrix?.(true, false);
      const matrix = array(mesh?.matrixWorld?.elements);
      nodes[group.uuid] = {
        type: "group",
        name: group.name,
        parent: group.parent?.uuid ?? null,
        origin: array(group.origin),
        rotation: array(group.rotation),
        matrix,
        worldPivot: matrix?.slice(12, 15),
        texture: group.texture,
        visible: group.visibility
      };
    }
    for (const cube of project().elements || []) {
      if (cube.type !== "cube") continue;
      const record = elements.get(cube.uuid);
      const parent = groupFrame(cube.parent);
      const last = previous?.frames.get(cube.uuid);
      const frame = sameScene && record && last?.record === record && last.parent === parent ? last : { record, parent };
      frames.set(cube.uuid, frame);
      if (frame === last) {
        nodes[cube.uuid] = previous.nodes[cube.uuid];
        continue;
      }
      const geo = geometryFor(cube, { pose: "edit" });
      nodes[cube.uuid] = {
        type: "cube",
        name: cube.name,
        parent: cube.parent?.uuid ?? null,
        from: array(cube.from),
        to: array(cube.to),
        origin: array(cube.origin),
        rotation: array(cube.rotation),
        inflate: cube.inflate,
        visible: cube.visibility,
        matrix: array(geo.matrix?.elements ?? geo.matrix),
        dimensions: array(geo.dimensions),
        localDimensions: array(geo.originalSize),
        worldPivot: array(geo.worldPivot),
        uv: {
          boxUV: cube.box_uv,
          offset: array(cube.uv_offset),
          mirror: cube.mirror_uv,
          faces: Object.fromEntries(Object.entries(cube.faces || {}).map(([key, face]) => [
            key,
            { uv: array(face.uv), rotation: face.rotation, texture: face.texture }
          ]))
        }
      };
    }
    return { model, edits, nodes, context: context2, frames, sceneState };
  }
  function remember(active3) {
    const state = snapshot(active3);
    if (active3.current?.model === state.model) {
      return { ...state, hash: active3.current.hash, checkpoint: active3.current.checkpoint, depth: active3.current.depth };
    }
    const hash = active3.checksum(state.model);
    let existing = active3.snapshots.get(hash);
    if (!existing) {
      const index = active3.snapshots.size;
      const base = active3.current;
      const compact = base && index % CHECKPOINT_INTERVAL !== 0 && base.depth < CHECKPOINT_INTERVAL - 1;
      const file = !base ? "initial.bbmodel" : `checkpoints/${index}.${compact ? "json" : "bbmodel"}`;
      const content = compact ? { base: base.checkpoint, edits: state.edits } : state.model;
      writeLocalFile(localData().path.join(active3.dir, file), JSON.stringify(content));
      existing = { checkpoint: file, depth: compact ? base.depth + 1 : 0 };
      active3.snapshots.set(hash, existing);
    }
    return { ...state, hash, ...existing };
  }
  function changes(before, after) {
    const affected = [];
    const beforeNodes = {};
    const afterNodes = {};
    const types = /* @__PURE__ */ new Set();
    for (const id of /* @__PURE__ */ new Set([...Object.keys(before.nodes), ...Object.keys(after.nodes)])) {
      const a = before.nodes[id];
      const b = after.nodes[id];
      if (equal(a, b)) continue;
      affected.push(id);
      if (a) beforeNodes[id] = a;
      if (b) afterNodes[id] = b;
      if (!a || !b) {
        types.add(`${a ? "delete" : "create"}_${(a ?? b).type}`);
        continue;
      }
      if (a.parent !== b.parent) types.add("reparent");
      if (a.name !== b.name) types.add("rename");
      if (!equal(a.origin, b.origin)) types.add("change_pivot");
      if (!equal(a.rotation, b.rotation)) types.add("rotate");
      if (a.inflate !== b.inflate) types.add("change_inflate");
      if (!equal(a.localDimensions, b.localDimensions)) types.add("resize");
      else if (!equal(a.from, b.from) || !equal(a.to, b.to)) types.add("move");
      if (!equal(a.uv, b.uv)) types.add("change_uv");
    }
    const beforeTextures = new Map((before.model.textures || []).map((texture) => [texture.uuid, texture]));
    const afterTextures = new Map((after.model.textures || []).map((texture) => [texture.uuid, texture]));
    const textures = [];
    for (const id of /* @__PURE__ */ new Set([...beforeTextures.keys(), ...afterTextures.keys()])) {
      const a = beforeTextures.get(id);
      const b = afterTextures.get(id);
      if (equal(a, b)) continue;
      const summary2 = (t) => t && {
        name: t.name,
        width: t.width,
        height: t.height,
        uv_width: t.uv_width,
        uv_height: t.uv_height,
        layers: t.layers?.map((layer) => layer.name)
      };
      textures.push({ id, before: summary2(a), after: summary2(b), pixelsChanged: a?.source !== b?.source });
    }
    if (textures.length) types.add("change_texture");
    if (!equal(before.model.resolution, after.model.resolution)) types.add("texture_resolution");
    return {
      affected,
      changes: [...types],
      textures,
      before: { checkpoint: before.checkpoint, ...before.context, nodes: beforeNodes, resolution: before.model.resolution },
      after: { checkpoint: after.checkpoint, ...after.context, nodes: afterNodes, resolution: after.model.resolution }
    };
  }
  function picture(options, view = "view") {
    const preview2 = globalThis.Preview?.selected;
    const camera = globalThis.Screencam;
    if (!preview2 || !camera) throw new Error("\u6A21\u578B\u89C6\u53E3\u622A\u56FE\u4E0D\u53EF\u7528\u3002");
    let data;
    const receive = (url) => {
      data = url;
    };
    if (view !== "view" || options.showGizmos || options.zoom) {
      const result = camera.advancedScreenshot(preview2, {
        anti_aliasing: "msaa",
        angle_preset: view,
        resolution: [options.width, options.height],
        zoom: options.zoom,
        show_gizmos: options.showGizmos
      }, receive);
      result?.catch(notify);
    } else {
      camera.screenshotPreview(preview2, { width: options.width, height: options.height, crop: false }, receive);
    }
    if (!data?.startsWith("data:image/png;base64,")) throw new Error("Blockbench \u672A\u8FD4\u56DE PNG \u89C6\u53E3\u622A\u56FE\u3002");
    return data.slice(data.indexOf(",") + 1);
  }
  function capture(active3, phase, index, options) {
    const { fs, path } = localData();
    fs.mkdirSync(path.join(active3.dir, "screenshots"), { recursive: true });
    const views2 = options.views ?? ["view"];
    const files = {};
    for (const view of views2) {
      try {
        const file = `screenshots/${phase}_${String(index).padStart(4, "0")}_${view}.png`;
        writeLocalFile(path.join(active3.dir, file), picture(options, view), "base64");
        files[view] = file;
      } catch (error) {
        active3.warnings.add(errorText(error));
      }
    }
    return files;
  }
  function addRow(active3, operation, fields2 = {}) {
    const row = { id: active3.operations.length + 1, timestampMs: Date.now() - active3.startedAt, operation, ...fields2 };
    active3.operations.push(row);
    return row;
  }
  function advance(active3, row, state, { type, original } = {}) {
    const current = active3.path.at(-1)?.after.checkpoint ?? active3.initial.checkpoint;
    if (current === state.checkpoint) return;
    if (type === "undo" && original === active3.path.at(-1) && original?.before.checkpoint === state.checkpoint) {
      active3.path.pop();
    } else if (type === "redo" && original?.before.checkpoint === current && original.after.checkpoint === state.checkpoint) {
      active3.path.push(original);
    } else {
      active3.path.push(row);
    }
  }
  function recordReplay(active3, row, before, after, entry) {
    row.replay = { before: before.hash, after: after.hash };
    row.semantic = { reason: row.kind === "checkpoint" ? "unrecorded_model_change" : "verified_tool_event_missing" };
    try {
      const { program, ...evidence } = buildReplayOperation(before.model, after.model, after.edits, entry);
      Object.assign(row.replay, evidence);
      if (!program) return;
      const file = `replay/${row.id}.json`;
      writeLocalFile(localData().path.join(active3.dir, file), JSON.stringify(program));
      Object.assign(row.replay, { method: "native_delta", file });
    } catch (error) {
      row.replay.reason = "operation_data_write_failed";
      active3.warnings.add(errorText(error));
    }
  }
  function checkpoint(active3, state, reason) {
    if (active3.current.checkpoint !== state.checkpoint) {
      const row = addRow(active3, "checkpoint", {
        kind: "checkpoint",
        reason,
        source: "snapshot",
        confidence: 1,
        ...changes(active3.current, state)
      });
      recordReplay(active3, row, active3.current, state);
      advance(active3, row, state);
    }
    active3.current = state;
  }
  function inferredOperation(label, diff, before) {
    const direct = OPERATIONS.get(String(label).toLowerCase());
    if (direct === "paint_texture" && ["brush_tool", "fill_tool", "gradient_tool"].includes(before.context.tool)) {
      return before.context.tool.replace("_tool", "");
    }
    if (direct) return direct;
    if (/\blayer\b/.test(String(label).toLowerCase()) && diff.textures.length) return "edit_texture_layer";
    return diff.changes.length === 1 ? diff.changes[0] : "edit";
  }
  function semanticDetails(event) {
    const { entry, projectId, undoLabel, replayOrigin, ...details } = event;
    const operation = details.operation;
    if (typeof operation === "string") return { ...details };
    if (operation && typeof operation === "object") {
      delete details.operation;
      return { ...details, ...operation, operation: operation.operation ?? operation.type ?? operation.name ?? operation.tool };
    }
  }
  function applySemantic(row, event, exactEntry = false) {
    const details = semanticDetails(event);
    if (typeof details?.operation !== "string") return;
    row.operation = details.operation;
    row.parameters = clone2(details);
    row.source = "custom_event";
    row.confidence = 1;
    row.semantic = semanticEvidence(row, event, exactEntry);
  }
  function discardPictures(active3, files) {
    const { fs, path } = localData();
    for (const file of Object.values(files || {})) {
      try {
        fs.unlinkSync(path.join(active3.dir, file));
      } catch (error) {
        active3.warnings.add(errorText(error));
      }
    }
  }
  function abandonPending(active3, details) {
    const pending = active3.pending;
    if (!pending && !details) return;
    active3.pending = void 0;
    if (!pending && active3.lastCancel && active3.lastCancel.timestampMs >= Date.now() - active3.startedAt - 50) {
      active3.lastCancel.parameters = clone2(details);
      active3.lastCancel.source = "custom_event";
      active3.lastCancel.confidence = 1;
      return;
    }
    discardPictures(active3, pending?.images);
    active3.lastCancel = addRow(active3, "cancel", {
      kind: "history",
      source: details ? "custom_event" : "inferred_from_diff",
      confidence: details ? 1 : 0.75,
      before: pending?.before.context,
      parameters: clone2(details)
    });
  }
  function onInit(event) {
    const active3 = session;
    if (active3.pending) abandonPending(active3);
    const before = remember(active3);
    checkpoint(active3, before, "\u7F16\u8F91\u5F00\u59CB\u524D\u89C2\u5BDF\u5230\u6A21\u578B\u72B6\u6001\u53D8\u5316\u3002");
    const index = active3.operations.length + 1;
    active3.pending = { save: event.save, before, index };
    if (active3.options.screenshots === "before_after" && active3.editCount % active3.options.every === 0) {
      active3.pending.images = capture(active3, "before", index, active3.options);
    }
  }
  function onFinish(event) {
    const active3 = session;
    const undo = undoSystem();
    const entry = undo?.history?.[undo.index - 1];
    if (entry?.type === "selection") return;
    const pending = active3.pending;
    active3.pending = void 0;
    const before = pending?.before ?? active3.current;
    const after = remember(active3);
    const diff = changes(before, after);
    const label = event.message ?? entry?.action ?? "";
    const operation = inferredOperation(label, diff, before);
    const row = addRow(active3, operation, {
      kind: "edit",
      undoLabel: label,
      remote: Boolean(event.remote) || void 0,
      source: "inferred_from_diff",
      confidence: operation === "edit" ? 0.5 : 0.75,
      boundary: "finished_edit",
      ...diff
    });
    if (entry && (!pending || entry.before === pending.save)) active3.entries.set(entry, row);
    recordReplay(active3, row, before, after, !pending || entry?.before === pending.save ? entry : void 0);
    if (pending?.semantic) applySemantic(row, pending.semantic);
    if (active3.options.screenshots !== "off" && active3.editCount % active3.options.every === 0) {
      row.screenshots = { before: pending?.images, after: capture(active3, "after", row.id, active3.options) };
    }
    active3.editCount++;
    advance(active3, row, after);
    active3.current = after;
    active3.recentEdit = row;
    queueMicrotask(() => {
      if (active3.recentEdit === row) active3.recentEdit = void 0;
    });
  }
  function onHistory(type, { entry } = {}) {
    const active3 = session;
    const original = entry && active3.entries.get(entry);
    if (entry?.type === "selection") {
      if (!active3.paused) addRow(active3, type, {
        kind: "history",
        selectionOnly: true,
        source: "native_event",
        confidence: 1,
        context: stateContext(),
        undoLabel: entry.action
      });
      return;
    }
    if (active3.paused && !original) return;
    const after = remember(active3);
    const row = addRow(active3, type, {
      kind: "history",
      source: "native_event",
      confidence: 1,
      duringPause: active3.paused || void 0,
      undoLabel: entry?.action,
      target: original?.id,
      ...changes(active3.current, after)
    });
    const change = type === "undo" && entry ? { type: entry.type, before: entry.post, post: entry.before } : entry;
    recordReplay(active3, row, active3.current, after, change);
    advance(active3, row, after, { type, original });
    active3.current = after;
  }
  function onSemantic(event) {
    const active3 = session;
    if (event?.projectId && event.projectId !== active3.project.uuid) return;
    const row = event?.entry ? active3.entries.get(event.entry) : active3.recentEdit;
    if (row && (!event.undoLabel || event.undoLabel === row.undoLabel)) applySemantic(row, event, Boolean(event.entry));
    else if (!event?.entry && active3.pending) active3.pending.semantic = event;
  }
  function contextEvent(operation, extra, preview2) {
    if (session.pending) return;
    const row = { kind: "context", source: "native_event", confidence: 1, context: stateContext(preview2), ...extra };
    const prev = session.operations.at(-1);
    if (operation === "camera" && prev?.operation === operation && prev.context.camera?.id === row.context.camera?.id) {
      prev.durationMs = Date.now() - session.startedAt - prev.timestampMs;
      prev.context = row.context;
    } else if (prev?.operation !== operation || !equal(prev.context, row.context) || !equal(prev.parameters, row.parameters)) {
      addRow(session, operation, row);
    }
  }
  function installRecording() {
    if (unload) return unload;
    const bb = globalThis.Blockbench;
    function listen(handler, { whilePaused = false } = {}) {
      return (event) => {
        if (!session || session.closed || session.project !== project() || session.paused && !whilePaused) return;
        try {
          handler(event || {});
        } catch (error) {
          session?.warnings.add(errorText(error));
        }
        updatePanel();
      };
    }
    const events = {
      init_edit: listen(onInit),
      finished_edit: listen(onFinish),
      undo: listen((event) => onHistory("undo", event), { whilePaused: true }),
      redo: listen((event) => onHistory("redo", event), { whilePaused: true }),
      ysm_model_operation: listen(onSemantic),
      ysm_model_cancelled: listen((event) => abandonPending(session, event)),
      update_selection: listen(() => contextEvent("selection")),
      select_mode: listen(() => contextEvent("mode")),
      change_color: listen(({ color, secondary }) => contextEvent("color", { parameters: { color, secondary } })),
      update_camera_position: listen(({ preview: preview2 }) => contextEvent("camera", void 0, preview2)),
      close_project(event) {
        if (session?.project !== event.project) return;
        try {
          stopRecording();
        } catch (error) {
          notify(error);
        }
      }
    };
    const tools = Object.values(globalThis.BarItems || {}).filter((item) => globalThis.Tool && item instanceof globalThis.Tool);
    const toolSelected = listen(() => contextEvent("tool"));
    const copied = listen(({ condition_met }) => {
      if (condition_met) contextEvent("copy");
    });
    const copyAction = globalThis.BarItems?.copy;
    copyAction?.on("trigger", copied);
    for (const tool of tools) tool.on("select", toolSelected);
    for (const [event, handler] of Object.entries(events)) bb.on(event, handler);
    const timer = setInterval(() => {
      if (session?.pending && session.project === project() && undoSystem()?.current_save !== session.pending.save) {
        abandonPending(session);
        updatePanel();
      }
    }, 150);
    const cancel = () => {
      if (unload !== cancel) return;
      if (session) try {
        stopRecording();
      } catch (error) {
        notify(error);
      }
      stopReplayTimer();
      clearInterval(timer);
      for (const [event, handler] of Object.entries(events)) bb.removeListener(event, handler);
      copyAction?.removeListener("trigger", copied);
      for (const tool of tools) tool.removeListener("select", toolSelected);
      panel?.delete();
      panel = void 0;
      unload = void 0;
    };
    return unload = cancel;
  }
  function requireSession() {
    if (!session || session.closed) throw new Error("\u5F53\u524D\u6CA1\u6709\u8FDB\u884C\u4E2D\u7684\u5F55\u5236\u3002");
    return session;
  }
  function requireProject(active3) {
    if (active3.project !== project()) throw new Error("\u8BF7\u5207\u56DE\u6B63\u5728\u5F55\u5236\u7684\u5DE5\u7A0B\u3002");
    if (undoSystem()?.current_save) throw new Error("\u8BF7\u5148\u5B8C\u6210\u6216\u53D6\u6D88\u5F53\u524D\u7F16\u8F91\u3002");
    if (active3.pending) abandonPending(active3);
  }
  function startRecording({
    title,
    author = "",
    scenario = "",
    screenshots = "off",
    width = 768,
    height = 512,
    every = 1,
    views: views2 = ["view"],
    showGizmos = false,
    zoom
  } = {}) {
    if (!unload) throw new Error("\u5EFA\u6A21\u5F55\u5236\u76D1\u542C\u5668\u5C1A\u672A\u5B89\u88C5\u3002");
    if (session) throw new Error("\u8BF7\u5148\u4FDD\u5B58\u5F53\u524D\u5F55\u5236\u3002");
    const current = project();
    if (!current) throw new Error("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u6A21\u578B\u5DE5\u7A0B\u3002");
    if (undoSystem()?.current_save) throw new Error("\u8BF7\u5148\u5B8C\u6210\u6216\u53D6\u6D88\u5F53\u524D\u7F16\u8F91\u3002");
    localData();
    const active3 = {
      id: makeId(),
      project: current,
      startedAt: Date.now(),
      title: title?.trim() || current.name || "\u5EFA\u6A21\u6559\u5B66\u5F55\u5236",
      author,
      scenario,
      version: globalThis.Blockbench.version,
      editCount: 0,
      checksum: modelChecksums(),
      options: { screenshots, width, height, every, views: views2, showGizmos, zoom },
      snapshots: /* @__PURE__ */ new Map(),
      warnings: /* @__PURE__ */ new Set(),
      entries: /* @__PURE__ */ new WeakMap(),
      operations: [],
      path: []
    };
    const { fs, path } = localData();
    active3.dir = recordingDir(active3.id);
    fs.mkdirSync(path.join(active3.dir, "checkpoints"), { recursive: true });
    fs.mkdirSync(path.join(active3.dir, "replay"));
    active3.current = active3.initial = remember(active3);
    session = active3;
    return { id: active3.id, state: "recording", ...active3.initial.context };
  }
  function pauseRecording(paused) {
    const active3 = requireSession();
    requireProject(active3);
    if (Boolean(active3.paused) === paused) return { id: active3.id, state: paused ? "paused" : "recording" };
    if (!paused) checkpoint(active3, remember(active3), "\u5F55\u5236\u6682\u505C\u671F\u95F4\u53D1\u751F\u53D8\u5316\uFF0C\u6062\u590D\u65F6\u8BB0\u5F55\u4E86\u72B6\u6001\u3002");
    active3.paused = paused;
    addRow(active3, paused ? "pause" : "resume", { kind: "context", source: "author", confidence: 1 });
    return { id: active3.id, state: paused ? "paused" : "recording" };
  }
  function markRecording({ text = "", type = "note", screenshot = false, views: views2, showGizmos, zoom, attachToStep = true } = {}) {
    const active3 = requireSession();
    requireProject(active3);
    if (!text.trim() && !screenshot) throw new Error("\u8BF7\u8F93\u5165\u539F\u59CB\u8BF4\u660E\u6216\u622A\u53D6\u4E00\u5F20\u56FE\u3002");
    const step = attachToStep ? active3.path.at(-1)?.id : void 0;
    const marker = addRow(active3, "annotation", {
      kind: "annotation",
      source: "author_annotation",
      confidence: 1,
      annotationType: type,
      text,
      step,
      context: stateContext()
    });
    if (screenshot) marker.screenshots = { current: capture(active3, "mark", marker.id, {
      ...active3.options,
      views: views2 ?? active3.options.views,
      showGizmos: showGizmos ?? active3.options.showGizmos,
      zoom: zoom ?? active3.options.zoom
    }) };
    return marker;
  }
  function initialStructure(state) {
    return { counts: {
      cubes: Object.values(state.nodes).filter((node) => node.type === "cube").length,
      groups: (state.model.groups || []).length,
      textures: (state.model.textures || []).length
    }, nodes: state.nodes };
  }
  function imagesFor(screenshots) {
    return Object.values(screenshots || {}).flatMap((views2) => Object.values(views2 || {}));
  }
  function markdown(manifest, steps, annotations) {
    const quote = (text) => text.split(/\r?\n/).map((line) => `    ${line}`).join("\n");
    const thumbnail = (file) => `![${file.split("/").at(-1)}](${file})`;
    const notes = (annotation) => [
      `**${MARKS[annotation.annotationType] || MARKS.note}**`,
      "",
      ...annotation.text ? [quote(annotation.text), ""] : [],
      ...imagesFor(annotation.screenshots).map(thumbnail),
      ""
    ];
    const lines = [
      `# ${manifest.title.replace(/[\r\n]/g, " ")}`,
      "",
      "## \u9002\u7528\u573A\u666F",
      "",
      manifest.scenario || "\u4F5C\u8005\u672A\u586B\u5199\u3002",
      "",
      "## \u521D\u59CB\u51E0\u4F55\u7ED3\u6784",
      "",
      `${manifest.initial.counts.cubes} \u4E2A\u65B9\u5757\uFF0C${manifest.initial.counts.groups} \u4E2A\u9AA8\u9ABC\uFF0C${manifest.initial.counts.textures} \u5F20\u8D34\u56FE\u3002`,
      "",
      "[\u521D\u59CB\u6A21\u578B](initial.bbmodel)",
      ""
    ];
    for (const step of steps) {
      lines.push(
        `## \u7B2C ${step.step} \u6B65\uFF1A${String(step.undoLabel || step.operation).replace(/[\r\n]/g, " ")}`,
        "",
        `\u64CD\u4F5C ${step.operation}\uFF0C\u6765\u6E90 ${step.source}\uFF0C\u7F6E\u4FE1\u5EA6 ${step.confidence}\u3002`,
        ""
      );
      if (step.reason) lines.push(step.reason, "");
      if (step.semantic?.method) lines.push("\u53EF\u5C1D\u8BD5\u91CD\u65B0\u6267\u884C\u5DF2\u8BB0\u5F55\u7684\u5DE5\u5177\u53C2\u6570\u3002", "");
      else if (step.semantic?.reason) lines.push(`\u5DE5\u5177\u53C2\u6570\u56DE\u653E\u53D7\u9650\uFF08${step.semantic.reason}\uFF09\u3002`, "");
      if (step.replay?.method) lines.push("\u6709\u539F\u751F Undo \u7F16\u8F91\u6570\u636E\u53EF\u72EC\u7ACB\u56DE\u653E\u3002", "");
      if (step.changes.length) lines.push(`\u53D8\u5316 ${step.changes.join("\u3001")}\u3002`, "");
      for (const [id, after] of Object.entries(step.after.nodes)) {
        const before = step.before.nodes[id];
        lines.push(`- ${after.name} (${id})\uFF0C\u67A2\u8F74 ${JSON.stringify(after.worldPivot ?? after.origin)}\uFF0C\u65CB\u8F6C ${JSON.stringify(before?.rotation ?? null)} \u2192 ${JSON.stringify(after.rotation ?? null)}\uFF0C\u5C3A\u5BF8 ${JSON.stringify(before?.localDimensions ?? null)} \u2192 ${JSON.stringify(after.localDimensions ?? null)}`);
      }
      if (step.parameters) lines.push("", "```json", JSON.stringify(step.parameters, null, 2), "```");
      lines.push("", ...imagesFor(step.screenshots).map(thumbnail), "");
      for (const annotation of annotations.filter((item) => item.step === step.id && item.annotationType !== "mistake")) lines.push(...notes(annotation));
    }
    lines.push("## \u6700\u7EC8\u6548\u679C", "", "[\u6700\u7EC8\u6A21\u578B](final.bbmodel)", "", ...imagesFor({ after: steps.at(-1)?.screenshots?.after }).map(thumbnail), "", "## \u4F5C\u8005\u8BF4\u660E", "");
    if (manifest.author) lines.push(manifest.author, "");
    for (const annotation of annotations.filter((item) => item.step == null && item.annotationType !== "mistake")) lines.push(...notes(annotation));
    const effectiveIds = new Set(steps.map((step) => step.id));
    const inactiveNotes = annotations.filter((item) => item.step != null && !effectiveIds.has(item.step) && item.annotationType !== "mistake");
    if (inactiveNotes.length) lines.push("### \u672A\u8FDB\u5165\u6700\u7EC8\u8DEF\u5F84\u7684\u6B65\u9AA4\u8BF4\u660E", "", ...inactiveNotes.flatMap(notes));
    lines.push("## \u5E38\u89C1\u9519\u8BEF", "");
    for (const annotation of annotations.filter((item) => item.annotationType === "mistake")) lines.push(...notes(annotation));
    lines.push("## \u53EF\u590D\u73B0\u64CD\u4F5C\u6570\u636E", "", "[\u6700\u7EC8\u6709\u6548\u6B65\u9AA4](steps.json) \xB7 [\u5B8C\u6574\u64CD\u4F5C\u5386\u53F2](operations.jsonl) \xB7 [\u539F\u59CB\u6559\u5B66\u6807\u8BB0](annotations.json)", "");
    return lines.join("\n");
  }
  function finishSession(active3) {
    if (active3.closed) return;
    if (project() === active3.project && !undoSystem()?.current_save) {
      if (active3.pending) abandonPending(active3);
      checkpoint(active3, remember(active3), "\u7ED3\u675F\u5F55\u5236\u65F6\u89C2\u5BDF\u5230\u6A21\u578B\u72B6\u6001\u53D8\u5316\u3002");
    } else if (active3.pending) {
      discardPictures(active3, active3.pending.images);
      active3.pending = void 0;
      active3.warnings.add("\u6700\u540E\u4E00\u4E2A\u672A\u5B8C\u6210\u7684\u4E8B\u52A1\u672A\u8FDB\u5165\u5F55\u5236\uFF0C\u6700\u7EC8\u6A21\u578B\u4E3A\u6700\u8FD1\u4E00\u6B21\u8BB0\u5F55\u7684\u68C0\u67E5\u70B9\u3002");
    } else if (project() !== active3.project) {
      active3.warnings.add("\u5F55\u5236\u5DE5\u7A0B\u672A\u9009\u4E2D\uFF0C\u6700\u7EC8\u6A21\u578B\u53D6\u6700\u8FD1\u4E00\u6B21\u8BB0\u5F55\u7684\u68C0\u67E5\u70B9\u3002");
    }
    active3.closed = Date.now();
  }
  function stopRecording() {
    if (!session) throw new Error("\u5F53\u524D\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u5F55\u5236\u3002");
    const active3 = session;
    finishSession(active3);
    const { path } = localData();
    const dir = active3.dir;
    const steps = active3.path.map((row, index) => ({ ...row, step: index + 1 }));
    const annotations = active3.operations.filter((row) => row.kind === "annotation");
    const manifest = {
      schemaVersion: VERSION,
      id: active3.id,
      title: active3.title,
      author: active3.author,
      scenario: active3.scenario,
      projectId: active3.project.uuid,
      blockbenchVersion: active3.version,
      format: active3.initial.model.meta?.model_format,
      startedAt: new Date(active3.startedAt).toISOString(),
      finishedAt: new Date(active3.closed).toISOString(),
      durationMs: active3.closed - active3.startedAt,
      stepCount: steps.length,
      operationCount: active3.operations.length,
      annotationCount: annotations.length,
      initial: { ...initialStructure(active3.initial), checksum: active3.initial.hash },
      checkpointCount: active3.snapshots.size,
      warnings: [...active3.warnings]
    };
    writeLocalFile(path.join(dir, "final.bbmodel"), JSON.stringify(active3.current.model));
    writeLocalFile(path.join(dir, "operations.jsonl"), active3.operations.map((row) => JSON.stringify(row)).join("\n") + "\n");
    writeLocalFile(path.join(dir, "steps.json"), JSON.stringify(steps, null, 2));
    writeLocalFile(path.join(dir, "annotations.json"), JSON.stringify(annotations, null, 2));
    writeLocalFile(path.join(dir, "tutorial.md"), markdown(manifest, steps, annotations));
    writeLocalFile(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
    session = void 0;
    return { ...manifest, initial: manifest.initial.counts, directory: dir };
  }
  function readRecordFile(id, file) {
    return localData().fs.readFileSync(localData().path.join(recordingDir(id), file), "utf8");
  }
  function recordingImage(id, file) {
    if (!/^screenshots\/(?:before|after|mark)_\d+_(?:view|north|south|east|west|top|bottom)\.png$/.test(file ?? "")) {
      throw new Error("\u622A\u56FE\u8DEF\u5F84\u65E0\u6548\u3002");
    }
    const data = localData().fs.readFileSync(localData().path.join(recordingDir(id), file), "base64");
    return { type: "image", data, mimeType: "image/png" };
  }
  function readRecording(id, { operations = false } = {}) {
    const manifest = JSON.parse(readRecordFile(id, "manifest.json"));
    if (![1, VERSION].includes(manifest.schemaVersion)) throw new Error(`\u4E0D\u652F\u6301\u7684\u5F55\u5236\u6570\u636E\u7248\u672C ${manifest.schemaVersion}\u3002`);
    const result = {
      manifest,
      steps: JSON.parse(readRecordFile(id, "steps.json")),
      annotations: JSON.parse(readRecordFile(id, "annotations.json"))
    };
    if (operations) result.operations = readRecordFile(id, "operations.jsonl").split("\n").filter(Boolean).map((line) => JSON.parse(line));
    return result;
  }
  function readRecordingCheckpoint(id, file) {
    return readCheckpoint((name2) => readRecordFile(id, name2), file);
  }
  function readReplayProgram(id, file) {
    if (!/^replay\/[1-9]\d*\.json$/.test(file)) throw new Error("\u5F55\u5236\u64CD\u4F5C\u6570\u636E\u8DEF\u5F84\u65E0\u6548\u3002");
    return JSON.parse(readRecordFile(id, file));
  }
  function listRecordings({ offset = 0, limit: limit2 = 30 } = {}) {
    const { root: root2, fs, path } = localData();
    const dir = path.join(root2, "recordings");
    if (!fs.existsSync(dir)) return { total: 0, recordings: [] };
    const recordings = fs.readdirSync(dir, { withFileTypes: true }).filter((item) => item.isDirectory()).flatMap(({ name: name2 }) => {
      if (!fs.existsSync(path.join(dir, name2, "manifest.json"))) return [];
      const manifest = JSON.parse(readRecordFile(name2, "manifest.json"));
      return [{ ...manifest, initial: manifest.initial.counts }];
    }).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    return { total: recordings.length, offset, recordings: recordings.slice(offset, offset + limit2) };
  }
  function getRecording({ id, step, offset = 0, limit: limit2 = 30, operations = false, screenshot = false }) {
    const record = readRecording(id, { operations });
    if (step !== void 0) {
      const item = record.steps[step - 1];
      if (!item) throw new Error(`\u5F55\u5236\u6CA1\u6709\u7B2C ${step} \u6B65\u3002`);
      const result = { id, step: item, annotations: record.annotations.filter((row) => row.step === item.id) };
      if (!screenshot) return result;
      return { content: [
        { type: "text", text: JSON.stringify(result) },
        ...imagesFor(item.screenshots).slice(0, 12).map((file) => recordingImage(id, file))
      ] };
    }
    const { manifest, steps, annotations } = record;
    return {
      manifest: { ...manifest, initial: manifest.initial.counts },
      offset,
      steps: steps.slice(offset, offset + limit2),
      annotations: annotations.slice(offset, offset + limit2),
      operations: record.operations?.slice(offset, offset + limit2)
    };
  }
  function stopReplayTimer() {
    clearTimeout(replayTimer);
    replayTimer = void 0;
  }
  async function openReplayProject(model, manifest, index) {
    const format = globalThis.Formats?.[model.meta?.model_format];
    const source = project();
    const codec = globalThis.Codecs?.project;
    if (!format || !codec?.parse || !globalThis.setupProject) throw new Error(`\u65E0\u6CD5\u56DE\u653E\u6A21\u578B\u683C\u5F0F ${model.meta?.model_format}\u3002`);
    if (source?.locked || undoSystem()?.current_save) throw new Error("\u5F53\u524D\u5DE5\u7A0B\u6709\u672A\u7ED3\u675F\u7684\u7F16\u8F91\uFF0C\u6682\u65F6\u65E0\u6CD5\u5207\u6362\u56DE\u653E\u3002");
    if (globalThis.Blockbench.isOlderThan?.(manifest.blockbenchVersion)) {
      throw new Error(`\u5F55\u5236\u6765\u81EA\u8F83\u65B0\u7248\u672C Blockbench ${manifest.blockbenchVersion}\uFF0C\u8BF7\u5347\u7EA7\u540E\u56DE\u653E\u3002`);
    }
    const missingTextures = (model.textures || []).filter((texture) => !texture.source?.startsWith("data:"));
    if (missingTextures.length) throw new Error(`\u68C0\u67E5\u70B9\u7F3A\u5C11\u5D4C\u5165\u8D34\u56FE ${missingTextures.map((texture) => texture.name).join("\u3001")}\u3002`);
    delete model.editor_state;
    delete model.history;
    let target;
    try {
      globalThis.setupProject(format);
      target = project();
      if (!target || target === source) throw new Error("Blockbench \u672A\u5207\u6362\u5230\u72EC\u7ACB\u7684\u56DE\u653E\u5DE5\u7A0B\u3002");
      codec.parse(model, "");
      const loaded = new Set([...target.elements || [], ...target.groups || []].map((node) => node.uuid));
      if ([...model.elements || [], ...model.groups || []].some((node) => !loaded.has(node.uuid))) {
        throw new Error("Blockbench \u672A\u590D\u73B0\u68C0\u67E5\u70B9\u4E2D\u7684\u5168\u90E8\u6A21\u578B\u5143\u7D20\u6216\u9AA8\u9ABC\u3002");
      }
      return target;
    } catch (error) {
      if (target && target !== source) await closeReplayProject(target, source).catch(notify);
      throw new Error(`\u56DE\u653E\u7B2C ${index} \u6B65\u5931\u8D25\uFF1A${errorText(error)}`);
    }
  }
  async function closeReplayProject(target, source) {
    const restore = project() === target || !project();
    try {
      await target.close(true);
    } finally {
      if (restore && (!globalThis.ModelProject?.all || globalThis.ModelProject.all.includes(source))) source?.select();
    }
  }
  function validateReplayStep(index, count) {
    if (!Number.isInteger(index) || index < 0 || index > count) throw new Error(`\u56DE\u653E\u6B65\u6570\u5E94\u5728 0 \u81F3 ${count} \u4E4B\u95F4\u3002`);
  }
  async function replayFromInitial(id, manifest, steps, mode) {
    const evidence = { initial: "initial.bbmodel", completedSteps: 0, steps: [] };
    const source = project();
    let target;
    try {
      const model = readRecordingCheckpoint(id, evidence.initial);
      target = await openReplayProject(model, manifest, 0);
      const checksum = modelChecksums();
      const initial = manifest.initial.checksum ?? checksum(model);
      let actual = checksum(compileModel());
      if (actual !== initial) {
        evidence.failure = { step: 0, reason: "initial_state_mismatch", expected: initial, actual };
      }
      for (const row of steps) {
        if (evidence.failure) break;
        const step = stepEvidence(row);
        const capability = mode === "semantic" ? row.semantic : row.replay;
        const method = mode === "semantic" ? "tool_parameters" : "native_delta";
        if (capability?.method !== method) {
          const { reason, missing, fields: fields2 } = capability ?? {};
          evidence.failure = { ...step, reason: reason ?? "legacy_snapshot_only", missing, fields: fields2 };
          break;
        }
        if (actual !== row.replay?.before) {
          evidence.failure = { ...step, reason: "operation_base_mismatch", expected: row.replay?.before, actual };
          break;
        }
        try {
          if (mode === "semantic") runSemanticOperation(row);
          else {
            const program = readReplayProgram(id, capability.file);
            const undo = undoSystem();
            if (typeof undo?.loadSave !== "function") throw new Error("Blockbench \u5F53\u524D\u7248\u672C\u7F3A\u5C11\u539F\u751F Undo \u52A0\u8F7D\u63A5\u53E3\u3002");
            undo.loadSave(program.after, program.before, "session");
          }
          if (project() !== target) throw new Error("\u56DE\u653E\u8FC7\u7A0B\u4E2D\u5207\u6362\u4E86\u5DE5\u7A0B\u3002");
          actual = checksum(compileModel());
        } catch (error) {
          evidence.failure = { ...step, reason: "operation_execution_failed", code: error.code, message: errorText(error) };
          break;
        }
        if (actual !== row.replay.after) {
          evidence.failure = { ...step, reason: "operation_result_mismatch", expected: row.replay.after, actual };
          break;
        }
        evidence.steps.push({ ...step, status: "verified", method, checksum: actual });
        evidence.completedSteps++;
      }
    } catch (error) {
      evidence.failure = { step: 0, reason: "initial_load_failed", code: error.code, message: errorText(error) };
    }
    if (evidence.failure && target) {
      try {
        await closeReplayProject(target, source);
      } catch (error) {
        evidence.cleanupError = errorText(error);
      }
    }
    return { target: evidence.failure ? void 0 : target, evidence };
  }
  async function replayRecording({ id, step, action = "seek", speed = 1, mode = "snapshot", fallback = "none" }) {
    if (!["snapshot", "semantic", "native_delta"].includes(mode)) throw new Error("\u56DE\u653E\u6A21\u5F0F\u65E0\u6548\u3002");
    if (!["none", "snapshot"].includes(fallback)) throw new Error("\u56DE\u653E\u56DE\u9000\u6A21\u5F0F\u65E0\u6548\u3002");
    if (action === "pause") {
      if (replay?.id === id) stopReplayTimer();
      return { id, step: replay?.id === id ? replay.index : void 0, mode: replay?.id === id ? replay.mode : mode, playing: false };
    }
    if (replayBusy) throw new Error("\u56DE\u653E\u6B63\u5728\u5207\u6362\u5DE5\u7A0B\u3002");
    stopReplayTimer();
    replayBusy = true;
    try {
      const record = readRecording(id);
      const { manifest, steps } = record;
      const previous = replay?.id === id ? replay.index : 0;
      const index = step ?? (action === "next" ? Math.min(previous + 1, steps.length) : action === "previous" ? Math.max(previous - 1, 0) : action === "play" && previous < steps.length ? previous : 0);
      validateReplayStep(index, steps.length);
      const row = steps[index - 1];
      const clip = index === 0 ? "initial.bbmodel" : row.after.checkpoint;
      const annotations = record.annotations.filter((item) => row ? item.step === row.id : item.step == null);
      const result = { id, step: index, stepCount: steps.length, requestedMode: mode, operation: row, annotations };
      const previousProject = replay?.project;
      let target;
      let actualMode = mode;
      let status = "complete";
      let evidence;
      if (mode !== "snapshot") {
        ({ target, evidence } = await replayFromInitial(id, manifest, steps.slice(0, index), mode));
        if (!target) {
          if (fallback === "none" || evidence.cleanupError) return { ...result, mode, status: "incomplete", evidence, playing: false };
          actualMode = "snapshot";
          status = "fallback";
        }
      }
      if (!target) {
        try {
          target = await openReplayProject(readRecordingCheckpoint(id, clip), manifest, index);
          evidence = { ...evidence, snapshot: clip };
        } catch (error) {
          if (status !== "fallback") throw error;
          return {
            ...result,
            mode,
            status: "incomplete",
            playing: false,
            evidence: { ...evidence, snapshotFailure: { checkpoint: clip, message: errorText(error) } }
          };
        }
      }
      target.name = `\u6559\u5B66\u56DE\u653E \xB7 ${manifest.title} \xB7 ${index}`;
      target.saved = true;
      replay = { id, index, project: target, operation: row, annotations, status, mode: actualMode, evidence };
      updatePanel();
      if (previousProject && previousProject !== target && previousProject.saved && globalThis.ModelProject?.all?.includes(previousProject)) {
        await previousProject.close(true);
      }
      const playing = action === "play" && index < steps.length;
      if (playing) {
        replayTimer = setTimeout(() => {
          if (project() === target) void replayRecording({ id, step: index + 1, action: "play", speed, mode, fallback }).catch(notify);
        }, Math.round(1e3 / speed));
      }
      return { ...result, projectId: target.uuid, playing, mode: actualMode, status, evidence };
    } finally {
      replayBusy = false;
    }
  }
  function exportRecording({ id, format = "markdown", includeFiles = false }) {
    const { fs, path } = localData();
    const directory2 = recordingDir(id);
    const record = readRecording(id, { operations: format === "json" });
    if (format === "markdown") return { id, directory: directory2, file: path.join(directory2, "tutorial.md"), markdown: readRecordFile(id, "tutorial.md") };
    if (format === "json" && includeFiles) {
      Object.assign(record, { snapshots: {}, screenshots: {} });
      if (record.manifest.schemaVersion >= 2) Object.assign(record, { checkpointDeltas: {}, replayPrograms: {} });
      const files = ["initial.bbmodel", "final.bbmodel", ...fs.readdirSync(path.join(directory2, "checkpoints")).filter((file) => /^\d+\.(?:bbmodel|json)$/.test(file)).map((file) => `checkpoints/${file}`)];
      for (const row of record.operations) {
        for (const file of imagesFor(row.screenshots)) record.screenshots[file] = recordingImage(id, file).data;
        if (row.replay?.file && record.replayPrograms) record.replayPrograms[row.replay.file] = readReplayProgram(id, row.replay.file);
      }
      for (const file of files) {
        const collection = file.endsWith(".json") ? record.checkpointDeltas : record.snapshots;
        if (collection) collection[file] = JSON.parse(readRecordFile(id, file));
      }
    }
    return { id, directory: directory2, ...format === "json" ? { data: record } : {}, files: {
      manifest: "manifest.json",
      initial: "initial.bbmodel",
      final: "final.bbmodel",
      operations: "operations.jsonl",
      steps: "steps.json",
      annotations: "annotations.json",
      tutorial: "tutorial.md",
      checkpoints: "checkpoints/",
      screenshots: "screenshots/",
      ...record.manifest.schemaVersion >= 2 ? { replay: "replay/" } : {}
    } };
  }
  function recordingTools(z) {
    const id = z.string().min(1);
    const page = { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() };
    const views2 = z.array(z.enum(VIEWS)).min(1).max(7).optional();
    const positiveStep = z.number().int().min(1).optional();
    const tool = (name2, description, schema, execute2) => ({ name: `modeling_record_${name2}`, description, parameters: z.object(schema), execute: execute2 });
    return [
      tool("start", "\u5F00\u59CB\u5F55\u5236\u5F53\u524D\u5DE5\u7A0B\u7684\u5EFA\u6A21\u4E8B\u52A1\uFF0C\u6570\u636E\u5B58\u5165\u672C\u5730\u3002", {
        title: z.string().optional(),
        author: z.string().optional(),
        scenario: z.string().optional(),
        screenshots: z.enum(["off", "after", "before_after"]).optional(),
        width: z.number().int().min(64).max(1920).optional(),
        height: z.number().int().min(64).max(1920).optional(),
        every: z.number().int().min(1).max(100).optional(),
        views: views2,
        showGizmos: z.boolean().optional(),
        zoom: z.number().min(1).max(400).optional()
      }, startRecording),
      tool("pause", "\u6682\u505C\u5F53\u524D\u5EFA\u6A21\u5F55\u5236\u3002", {}, () => pauseRecording(true)),
      tool("resume", "\u6062\u590D\u5F53\u524D\u5EFA\u6A21\u5F55\u5236\u3002", {}, () => pauseRecording(false)),
      tool("mark", "\u4FDD\u5B58\u539F\u59CB\u6559\u5B66\u8BF4\u660E\uFF0C\u6309\u9700\u9644\u4E0A\u5F53\u524D\u6A21\u578B\u89C6\u53E3\u622A\u56FE\u3002", {
        text: z.string().optional(),
        type: z.enum(Object.keys(MARKS)).optional(),
        screenshot: z.boolean().optional(),
        views: views2,
        showGizmos: z.boolean().optional(),
        zoom: z.number().min(1).max(400).optional(),
        attachToStep: z.boolean().optional()
      }, markRecording),
      tool("stop", "\u4FDD\u5B58\u521D\u59CB\u548C\u6700\u7EC8\u6A21\u578B\u3001\u539F\u59CB\u64CD\u4F5C\u3001\u6700\u7EC8\u8DEF\u5F84\u3001\u6807\u6CE8\u4E0E Markdown\u3002", {}, stopRecording),
      tool("list", "\u5217\u51FA\u672C\u5730\u6559\u5B66\u5F55\u5236\u3002", page, listRecordings),
      tool("get", "\u67E5\u770B\u6709\u6548\u6B65\u9AA4\u3001\u4F5C\u8005\u6807\u6CE8\u6216\u539F\u59CB\u4E8B\u52A1\u3002\u6307\u5B9A\u6B65\u9AA4\u65F6\u53EF\u8FD4\u56DE\u622A\u56FE\u3002", {
        id,
        step: positiveStep,
        ...page,
        operations: z.boolean().optional(),
        screenshot: z.boolean().optional()
      }, getRecording),
      tool("replay", "\u5728\u72EC\u7ACB\u5DE5\u7A0B\u56DE\u653E\u3002snapshot \u6062\u590D\u68C0\u67E5\u70B9\uFF0Csemantic \u91CD\u8DD1\u5DE5\u5177\u53C2\u6570\uFF0Cnative_delta \u5E94\u7528\u539F\u751F Undo \u7F16\u8F91\u3002\u6B65\u9AA4 0 \u4E3A\u521D\u59CB\u6A21\u578B\u3002", {
        id,
        step: z.number().int().min(0).optional(),
        action: z.enum(["seek", "next", "previous", "play", "pause"]).optional(),
        speed: z.number().min(0.1).max(8).optional(),
        mode: z.enum(["snapshot", "semantic", "native_delta"]).optional(),
        fallback: z.enum(["none", "snapshot"]).optional()
      }, replayRecording),
      tool("export", "\u8BFB\u53D6\u672C\u5730\u6559\u5B66\u76EE\u5F55\u3001\u673A\u5668\u53EF\u8BFB\u6570\u636E\u6216 Markdown \u6559\u7A0B\u3002includeFiles \u53EF\u5C06\u5F55\u5236\u9644\u4EF6\u968F JSON \u8FD4\u56DE\u3002", {
        id,
        format: z.enum(["directory", "json", "markdown"]).optional(),
        includeFiles: z.boolean().optional()
      }, exportRecording)
    ];
  }
  function updatePanel() {
    panel?.refresh?.();
  }
  function showRecordingPanel() {
    if (panel) {
      if (panel.slot === "hidden") panel.moveTo("float");
      panel.moveToFront();
      panel.refresh();
      return panel;
    }
    const node = document.createElement("div");
    node.style.padding = "8px";
    node.style.overflow = "auto";
    const make = (tag, text, parent = node) => {
      const element = document.createElement(tag);
      if (text) element.textContent = text;
      parent.append(element);
      return element;
    };
    const status = make("p");
    const storageControls = make("div");
    const title = make("input");
    title.placeholder = "\u5F55\u5236\u6807\u9898";
    const auto = make("select");
    for (const [value, label] of [["off", "\u81EA\u52A8\u622A\u56FE\u5173\u95ED"], ["after", "\u6BCF\u6B65\u64CD\u4F5C\u540E\u622A\u56FE"], ["before_after", "\u6BCF\u6B65\u524D\u540E\u622A\u56FE"]]) {
      make("option", label, auto).value = value;
    }
    const recordButtons = make("div");
    const markers = make("div");
    const kind = make("select", void 0, markers);
    for (const [value, label] of Object.entries(MARKS)) make("option", label, kind).value = value;
    kind.value = "note";
    const note = make("textarea", void 0, markers);
    note.placeholder = "\u8F93\u5165\u539F\u59CB\u6559\u5B66\u8BF4\u660E";
    const library = make("div");
    const saved = make("select", void 0, library);
    const steps = make("select", void 0, library);
    const mode = make("select", void 0, library);
    mode.title = "\u56DE\u653E\u6A21\u5F0F";
    for (const [value, label] of [["snapshot", "\u5FEB\u7167\u56DE\u653E"], ["semantic", "\u5DE5\u5177\u53C2\u6570\u56DE\u653E"], ["native_delta", "\u539F\u751F Undo \u7F16\u8F91\u56DE\u653E"]]) {
      make("option", label, mode).value = value;
    }
    const speed = make("input", void 0, library);
    speed.type = "number";
    speed.min = "0.1";
    speed.max = "8";
    speed.step = "0.1";
    speed.value = "1";
    speed.title = "\u64AD\u653E\u901F\u5EA6";
    const details = make("pre", void 0, library);
    details.style.whiteSpace = "pre-wrap";
    const live = make("ol");
    let lastShown;
    let lastReplay;
    const button = (label, fn, parent, control = true) => {
      const element = make("button", label, parent);
      element.type = "button";
      element.addEventListener("click", async () => {
        if (control) element.disabled = true;
        try {
          await fn();
          updatePanel();
        } catch (error) {
          notify(error);
        } finally {
          if (control) element.disabled = false;
        }
      });
      return element;
    };
    button("\u6388\u6743\u672C\u5730\u5B58\u50A8", () => ensureRecordingStorage({ interactive: true }), storageControls);
    const refreshSteps = () => {
      lastReplay = void 0;
      steps.replaceChildren();
      details.textContent = "";
      if (!saved.value) return;
      const record = readRecording(saved.value);
      make("option", "\u521D\u59CB\u6A21\u578B", steps).value = "0";
      for (const row of record.steps) make("option", `${row.step} \xB7 ${row.undoLabel || row.operation}`, steps).value = String(row.step);
    };
    const refreshLibrary = () => {
      const value = saved.value;
      saved.replaceChildren();
      for (const rec of listRecordings().recordings) make("option", rec.title, saved).value = rec.id;
      if ([...saved.options].some((option) => option.value === value)) saved.value = value;
      refreshSteps();
    };
    const play = async (action, step) => {
      const result = await replayRecording({
        id: saved.value,
        action,
        step,
        mode: mode.value,
        speed: Math.min(8, Math.max(0.1, Number(speed.value) || 1))
      });
      if (result.status === "incomplete") details.textContent = JSON.stringify(result.evidence.failure, null, 2);
    };
    saved.addEventListener("change", refreshSteps);
    const start = button("\u5F00\u59CB\u5F55\u5236", () => startRecording({ title: title.value, screenshots: auto.value }), recordButtons);
    const pause = button("\u6682\u505C\u5F55\u5236", () => pauseRecording(true), recordButtons);
    const resume = button("\u7EE7\u7EED\u5F55\u5236", () => pauseRecording(false), recordButtons);
    const stop = button("\u7ED3\u675F\u5F55\u5236", () => {
      stopRecording();
      refreshLibrary();
    }, recordButtons);
    button("\u6DFB\u52A0\u6559\u5B66\u6807\u8BB0", () => {
      markRecording({ type: kind.value, text: note.value });
      note.value = "";
    }, markers);
    button("\u622A\u53D6\u5F53\u524D\u6B65\u9AA4", () => {
      markRecording({ type: kind.value, text: note.value, screenshot: true });
      note.value = "";
    }, markers);
    button("\u8BFB\u53D6\u672C\u5730\u5F55\u5236", refreshLibrary, library);
    button("\u8DF3\u8F6C", () => play("seek", Number(steps.value)), library);
    button("\u4E0A\u4E00\u6B65", () => play("previous"), library);
    button("\u4E0B\u4E00\u6B65", () => play("next"), library);
    button("\u81EA\u52A8\u64AD\u653E", () => play("play", Number(steps.value)), library);
    button("\u6682\u505C\u64AD\u653E", () => play("pause"), library);
    button("\u5BFC\u51FA\u6559\u5B66\u6570\u636E", () => {
      const { data } = exportRecording({ id: saved.value, format: "json", includeFiles: true });
      Blockbench.export({ type: "\u5EFA\u6A21\u6559\u5B66\u6570\u636E", extensions: ["json"], name: saved.value, content: JSON.stringify(data) });
    }, library);
    button("\u5BFC\u51FA Markdown", () => {
      const result = exportRecording({ id: saved.value });
      Blockbench.export({ type: "Markdown \u6559\u7A0B", extensions: ["md"], name: "tutorial", startpath: result.file, content: result.markdown });
    }, library);
    panel = new globalThis.Panel("ysm_modeling_recording", {
      name: "\u5EFA\u6A21\u6559\u5B66\u5F55\u5236",
      icon: "fiber_manual_record",
      default_position: { slot: "float", float_position: [120, 80], float_size: [370, 450] },
      resizable: true
    });
    panel.node.append(node);
    panel.refresh = () => {
      const active3 = session;
      storageControls.hidden = Boolean(storage);
      status.textContent = active3 ? `${active3.closed ? "\u5F85\u4FDD\u5B58" : active3.paused ? "\u5DF2\u6682\u505C" : "\u5F55\u5236\u4E2D"} \xB7 ${active3.title} \xB7 ${active3.path.length} \u6B65` : "\u5F53\u524D\u6CA1\u6709\u8FDB\u884C\u4E2D\u7684\u5F55\u5236";
      start.hidden = Boolean(active3);
      pause.hidden = !active3 || active3.paused || active3.closed;
      resume.hidden = !active3?.paused || active3.closed;
      stop.hidden = !active3;
      markers.hidden = !active3 || active3.closed;
      if (replay && replay !== lastReplay && saved.value === replay.id) {
        lastReplay = replay;
        steps.value = String(replay.index);
        const row = replay.operation;
        details.textContent = [
          replay.mode,
          row?.undoLabel || row?.operation,
          row && JSON.stringify(row.parameters || { changes: row.changes, affected: row.affected }, null, 2),
          ...replay.annotations.map((item) => item.text)
        ].filter(Boolean).join("\n");
      }
      const rows = active3?.path;
      const key = rows?.slice(-20).map((row) => `${row.id}:${row.operation}`).join(",");
      if (lastShown !== key) {
        lastShown = key;
        live.replaceChildren();
        for (const row of rows?.slice(-20) || []) make("li", row.undoLabel || row.operation, live);
      }
    };
    if (panel.slot === "hidden") panel.moveTo("float");
    panel.refresh();
    return panel;
  }

  // src/relationships.js
  var INSPECTION_ISSUES = /* @__PURE__ */ new WeakMap();
  var MAX_STORED_ISSUES = 300;
  var EPS2 = 1e-7;
  var DEG = 180 / Math.PI;
  var clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  var mix = (a, b, t) => a.clone().lerp(b, t);
  var angleDegrees = (dot) => Math.acos(clamp(dot, -1, 1)) * DEG;
  var asArray = (vector2) => vector2.toArray().map((v) => +v.toFixed(7));
  var indices = (feature) => feature.vertices;
  var xyz = ["x", "y", "z"];
  var faceVertices = (box, face) => indices(face).map((index) => box.vertices[index]);
  var boxScale = (box) => box.dimensions.length();
  function boundsDistance(a, b) {
    return Math.hypot(...xyz.map((axis) => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis])));
  }
  function project2(vertices, axis, origin) {
    const offset = origin.dot(axis);
    let min = Infinity;
    let max = -Infinity;
    for (const vertex of vertices) {
      const value = vertex.dot(axis) - offset;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    return [min, max];
  }
  function pointBoxDepth(box, point) {
    let depth = Infinity;
    for (const face of box.faces) {
      if (face.normal.lengthSq() <= EPS2 * EPS2) continue;
      depth = Math.min(depth, face.normal.dot(face.center.clone().sub(point)));
    }
    return depth === Infinity ? -Infinity : depth;
  }
  function dimensionRank(box, epsilon) {
    return [1, 2, 4].filter((bit) => box.vertices[0].distanceTo(box.vertices[bit]) > epsilon).length;
  }
  function separatingAxes(a, b, epsilon = EPS2) {
    const directions = [...a.faces.map((face) => face.normal), ...b.faces.map((face) => face.normal)];
    for (const da of a.axes) {
      for (const db of b.axes) directions.push(da.clone().cross(db));
    }
    directions.push(...a.axes, ...b.axes);
    const axes = [];
    let maxSeparation = -Infinity;
    let limitingAxis;
    for (const direction of directions) {
      if (direction.lengthSq() < EPS2 * EPS2) continue;
      const axis = direction.clone().normalize();
      if (axes.some((previous) => previous.clone().cross(axis).lengthSq() <= EPS2 * EPS2)) continue;
      axes.push(axis);
      const [aMin, aMax] = project2(a.vertices, axis, a.center);
      const [bMin, bMax] = project2(b.vertices, axis, a.center);
      const positive2 = bMin - aMax;
      const negative = aMin - bMax;
      const separation = Math.max(positive2, negative);
      if (separation > maxSeparation) {
        maxSeparation = separation;
        limitingAxis = axis.clone().multiplyScalar(positive2 >= negative ? 1 : -1);
      }
    }
    const separated = maxSeparation > epsilon;
    const ranks = [dimensionRank(a, epsilon), dimensionRank(b, epsilon)];
    const hasVolume = !separated && ranks.every((rank) => rank === 3) && maxSeparation < -epsilon;
    const aInsideB = !separated && a.vertices.every((point) => pointBoxDepth(b, point) >= -epsilon);
    const bInsideA = !separated && b.vertices.every((point) => pointBoxDepth(a, point) >= -epsilon);
    return {
      intersects: !separated,
      hasVolume,
      aInsideB,
      bInsideA,
      ranks,
      axis: limitingAxis,
      separation: Math.max(0, maxSeparation),
      signedSeparation: maxSeparation,
      penetrationDepth: hasVolume ? -maxSeparation : 0
    };
  }
  function closestSegments(a0, a1, b0, b1) {
    const u = a1.clone().sub(a0);
    const v = b1.clone().sub(b0);
    const w = a0.clone().sub(b0);
    const uu = u.lengthSq();
    const vv = v.lengthSq();
    const uv = u.dot(v);
    const uw = u.dot(w);
    const vw = v.dot(w);
    const determinant = uu * vv - uv * uv;
    let s = 0;
    let t = 0;
    if (uu > EPS2 * EPS2 && vv > EPS2 * EPS2) {
      if (determinant > EPS2 * EPS2 * uu * vv) s = clamp((uv * vw - vv * uw) / determinant);
      t = (uv * s + vw) / vv;
      if (t < 0 || t > 1) {
        t = clamp(t);
        s = clamp((uv * t - uw) / uu);
      }
    } else if (uu > EPS2 * EPS2) {
      s = clamp(-uw / uu);
    } else if (vv > EPS2 * EPS2) {
      t = clamp(vw / vv);
    }
    const pointA = mix(a0, a1, s);
    const pointB = mix(b0, b1, t);
    return { pointA, pointB, distance: pointA.distanceTo(pointB), s, t };
  }
  function polygonEdges(polygon) {
    return polygon.map((point, i) => [point, polygon[(i + 1) % polygon.length]]);
  }
  function polygonContains(polygon, point, normal, epsilon = EPS2) {
    let positive2 = false;
    let negative = false;
    let area = 0;
    for (const [start, end] of polygonEdges(polygon)) {
      const edge = end.clone().sub(start);
      const cross = edge.clone().cross(point.clone().sub(start)).dot(normal);
      area += start.clone().sub(polygon[0]).cross(end.clone().sub(polygon[0])).dot(normal);
      const limit2 = epsilon * edge.length();
      positive2 ||= cross > limit2;
      negative ||= cross < -limit2;
      if (positive2 && negative) return false;
    }
    return Math.abs(area) > EPS2 * EPS2;
  }
  function segmentPlane(start, end, face) {
    const d0 = face.normal.dot(start.clone().sub(face.center));
    const d1 = face.normal.dot(end.clone().sub(face.center));
    if (Math.abs(d0 - d1) <= EPS2 || d0 * d1 > 0) return null;
    return mix(start, end, d0 / (d0 - d1));
  }
  function closestFaces(polygonA, polygonB, faceA, faceB) {
    const edgesA = polygonEdges(polygonA);
    const edgesB = polygonEdges(polygonB);
    let closest = { distance: Infinity };
    const update2 = (pointA, pointB) => {
      const distance = pointA.distanceTo(pointB);
      if (distance < closest.distance) closest = { pointA, pointB, distance };
    };
    for (const [polygon, edges, other, face, reverse] of [
      [polygonA, edgesA, polygonB, faceB, false],
      [polygonB, edgesB, polygonA, faceA, true]
    ]) {
      for (const edge of edges) {
        const hit = segmentPlane(...edge, face);
        if (hit && polygonContains(other, hit, face.normal)) return { pointA: hit, pointB: hit, distance: 0 };
      }
      for (const point of polygon) {
        const distance = face.normal.dot(point.clone().sub(face.center));
        if (Math.abs(distance) >= closest.distance) continue;
        const projection = point.clone().addScaledVector(face.normal, -distance);
        if (polygonContains(other, projection, face.normal)) {
          if (reverse) update2(projection, point);
          else update2(point, projection);
        }
      }
    }
    for (const edgeA of edgesA) {
      for (const edgeB of edgesB) {
        const { pointA, pointB } = closestSegments(...edgeA, ...edgeB);
        update2(pointA, pointB);
      }
    }
    return closest;
  }
  function surfaceContacts(a, b, all) {
    let closest;
    let closestFacesPair;
    let closestFootprint;
    const pairs = all ? [] : void 0;
    const footprint = (result, faceA, faceB) => result.angle >= 179.999 ? projectedContact(a, b, faceA, faceB, result.distance + EPS2) : null;
    for (const faceA of a.faces) {
      const polygonA = faceVertices(a, faceA);
      for (const faceB of b.faces) {
        const result = {
          a: faceA.id,
          b: faceB.id,
          angle: angleDegrees(faceA.normal.dot(faceB.normal)),
          ...closestFaces(polygonA, faceVertices(b, faceB), faceA, faceB)
        };
        pairs?.push(result);
        let take = !closest || result.distance < closest.distance - EPS2;
        let region;
        if (!take && Math.abs(result.distance - closest.distance) <= EPS2) {
          closestFootprint ??= footprint(closest, ...closestFacesPair);
          region = footprint(result, faceA, faceB);
          const difference = (region?.area ?? 0) - (closestFootprint?.area ?? 0);
          take = difference > EPS2 * EPS2 || Math.abs(difference) <= EPS2 * EPS2 && result.angle > closest.angle;
        }
        if (take) {
          closest = result;
          closestFacesPair = [faceA, faceB];
          closestFootprint = region;
        }
      }
    }
    if (closest) {
      closestFootprint ??= footprint(closest, ...closestFacesPair);
      if (closestFootprint && Math.abs(Math.abs(closestFootprint.offset) - closest.distance) <= EPS2) {
        closest = { ...closest, pointA: closestFootprint.point, pointB: closestFootprint.pointB, projectedArea: closestFootprint.area };
      }
    }
    return { closest, pairs };
  }
  function nearestVertices(a, b) {
    let closest = { distance: Infinity };
    for (const [indexA, pointA] of a.vertices.entries()) {
      for (const [indexB, pointB] of b.vertices.entries()) {
        const distance = pointA.distanceTo(pointB);
        if (distance < closest.distance) closest = { a: `v${indexA}`, b: `v${indexB}`, pointA, pointB, distance };
      }
    }
    return closest;
  }
  function nearestEdges(a, b) {
    let closest = { distance: Infinity };
    for (const edgeA of a.edges) {
      const [a0, a1] = indices(edgeA).map((index) => a.vertices[index]);
      const u = a1.clone().sub(a0);
      for (const edgeB of b.edges) {
        const [b0, b1] = indices(edgeB).map((index) => b.vertices[index]);
        const result = closestSegments(a0, a1, b0, b1);
        if (result.distance >= closest.distance) continue;
        const v = b1.clone().sub(b0);
        closest = {
          a: edgeA.id,
          b: edgeB.id,
          ...result,
          angle: u.lengthSq() > EPS2 * EPS2 && v.lengthSq() > EPS2 * EPS2 ? angleDegrees(Math.abs(u.clone().normalize().dot(v.normalize()))) : null
        };
      }
    }
    return closest;
  }
  var cross2 = (a, b, point) => (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
  function polygonArea(polygon) {
    let twiceArea = 0;
    for (let i = 1; i < polygon.length - 1; i++) twiceArea += cross2(polygon[0], polygon[i], polygon[i + 1]);
    return twiceArea / 2;
  }
  function clipPolygon(subject, clip) {
    const orientation2 = Math.sign(polygonArea(clip));
    if (!orientation2) return [];
    let polygon = subject;
    for (let i = 0; i < clip.length; i++) {
      const a = clip[i];
      const b = clip[(i + 1) % clip.length];
      const next = [];
      for (let j = 0; j < polygon.length; j++) {
        const start = polygon[j];
        const end = polygon[(j + 1) % polygon.length];
        const begin = orientation2 * cross2(a, b, start);
        const finish2 = orientation2 * cross2(a, b, end);
        if (begin >= 0 !== finish2 >= 0) {
          const t = begin / (begin - finish2);
          next.push([start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t]);
        }
        if (finish2 >= 0) next.push(end);
      }
      polygon = next;
    }
    return polygon;
  }
  function projectedContact(a, b, faceA, faceB, maxOffset) {
    const polygonA = faceVertices(a, faceA);
    const polygonB = faceVertices(b, faceB);
    const line = polygonEdges(polygonA).find(([p, q]) => p.distanceToSquared(q) > EPS2 * EPS2);
    if (!line) return null;
    const u = line[1].clone().sub(line[0]).normalize();
    const v = faceA.normal.clone().cross(u).normalize();
    const origin = faceA.center;
    const to2D = (point2) => {
      const offset2 = point2.clone().sub(origin);
      return [offset2.dot(u), offset2.dot(v)];
    };
    const coordsA = polygonA.map(to2D);
    const coordsB = polygonB.map(to2D);
    const minimumArea = Math.min(Math.abs(polygonArea(coordsA)), Math.abs(polygonArea(coordsB)));
    if (minimumArea <= EPS2 * EPS2) return null;
    const normalDot = faceB.normal.dot(faceA.normal);
    if (Math.abs(normalDot) <= EPS2) return null;
    const signedOffset = (point2) => faceB.normal.dot(faceB.center.clone().sub(point2)) / normalDot;
    const toWorld = ([x, y]) => origin.clone().addScaledVector(u, x).addScaledVector(v, y);
    let clipped = clipPolygon(coordsB, coordsA);
    for (const sign of [-1, 1]) {
      const next = [];
      for (let i = 0; i < clipped.length; i++) {
        const start = clipped[i];
        const end = clipped[(i + 1) % clipped.length];
        const ds = maxOffset - sign * signedOffset(toWorld(start));
        const de = maxOffset - sign * signedOffset(toWorld(end));
        if (ds >= 0 !== de >= 0) {
          const t = ds / (ds - de);
          next.push([start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t]);
        }
        if (de >= 0) next.push(end);
      }
      clipped = next;
    }
    const area = Math.abs(polygonArea(clipped));
    if (area <= EPS2 * EPS2) return null;
    const footprint = clipped.map(toWorld);
    const point = footprint.reduce((sum, corner) => sum.add(corner), origin.clone().set(0, 0, 0)).divideScalar(footprint.length);
    const offsets = footprint.map(signedOffset);
    const offset = signedOffset(point);
    return {
      a: faceA.id,
      b: faceB.id,
      area,
      overlapRatio: clamp(area / minimumArea),
      offset,
      minOffset: Math.min(...offsets),
      maxOffset: Math.max(...offsets),
      point,
      pointB: point.clone().addScaledVector(faceA.normal, offset),
      footprint,
      angle: angleDegrees(normalDot)
    };
  }
  function coplanarContacts(a, b, tolerance = 0.01, angularTolerance = 1) {
    const contacts = [];
    const cosine = Math.cos(angularTolerance / DEG);
    for (const faceA of a.faces) {
      for (const faceB of b.faces) {
        if (Math.abs(faceA.normal.dot(faceB.normal)) < cosine) continue;
        const contact = projectedContact(a, b, faceA, faceB, tolerance);
        if (!contact) continue;
        contacts.push({
          ...contact,
          kind: Math.max(Math.abs(contact.minOffset), Math.abs(contact.maxOffset)) <= EPS2 && Math.min(contact.angle, 180 - contact.angle) <= 1e-4 ? "coplanar" : "near_coplanar",
          orientation: contact.angle > 90 ? "opposite" : "same"
        });
      }
    }
    return contacts.sort((first, second) => second.area - first.area);
  }
  function uninflatedWorldVertices(box) {
    if (!box.originalVertices) return box.vertices;
    const center = mix(box.originalVertices[0], box.originalVertices[7], 0.5);
    const origin = center.clone().sub(mix(box.localVertices[0], box.localVertices[7], 0.5));
    const stretch = box.cube?.stretch ? new THREE.Vector3().fromArray(box.cube.stretch) : null;
    return box.originalVertices.map((vertex) => {
      const local = vertex.clone();
      if (stretch) local.sub(center).multiply(stretch).add(center);
      return local.sub(origin).applyMatrix4(box.matrix);
    });
  }
  function lowerPivotCorner(box, tolerance = 2e-3) {
    const local = box.originalVertices ?? box.localVertices;
    const lowerBit = local[2].y < local[0].y ? 2 : 0;
    const lower = [lowerBit, lowerBit + 1, lowerBit + 4, lowerBit + 5];
    const vertices = uninflatedWorldVertices(box);
    const index = lower.reduce((best, current) => box.worldPivot.distanceToSquared(vertices[current]) < box.worldPivot.distanceToSquared(vertices[best]) ? current : best);
    const point = vertices[index];
    const distance = box.worldPivot.distanceTo(point);
    return distance <= tolerance ? { index, point, distance } : null;
  }
  function sharedLowerCorners(a, b, tolerance = 2e-3) {
    const matches2 = [];
    for (const [fold, main] of [[a, b], [b, a]]) {
      const pivot = lowerPivotCorner(fold, tolerance);
      if (!pivot) continue;
      const local = main.originalVertices ?? main.localVertices;
      const lowerBit = local[2].y < local[0].y ? 2 : 0;
      const vertices = uninflatedWorldVertices(main);
      for (const index of [lowerBit, lowerBit + 1, lowerBit + 4, lowerBit + 5]) {
        const error = pivot.point.distanceTo(vertices[index]);
        if (error <= tolerance) matches2.push({
          fold: fold.id,
          main: main.id,
          foldVertexId: `v${pivot.index}`,
          mainVertexId: `v${index}`,
          distance: error,
          pivotDistance: pivot.distance,
          position: asArray(pivot.point)
        });
      }
    }
    return matches2;
  }
  function opposingFootprints(a, b, maxGap) {
    const contacts = [];
    for (const faceA of a.faces) {
      for (const faceB of b.faces) {
        if (faceA.normal.dot(faceB.normal) > -0.8) continue;
        const contact = projectedContact(a, b, faceA, faceB, maxGap);
        if (!contact || contact.offset <= EPS2 || contact.overlapRatio < 0.03) continue;
        if (faceB.normal.dot(contact.point.clone().sub(contact.pointB)) <= EPS2) continue;
        contacts.push(contact);
      }
    }
    return contacts.sort((first, second) => second.area - first.area);
  }
  function serialContact(contact) {
    if (!contact) return void 0;
    const { point, pointA, pointB, footprint, ...rest } = contact;
    return {
      ...rest,
      ...point && { point: asArray(point) },
      ...pointA && { pointA: asArray(pointA) },
      ...pointB && { pointB: asArray(pointB) },
      ...footprint && { footprint: footprint.map(asArray) }
    };
  }
  function inspectBoxPair(a, b, options = {}) {
    const { tolerance = EPS2, coplanarTolerance = 0.01, maxGap = 0.5 } = options;
    const sat = separatingAxes(a, b, tolerance);
    let relationship = "separated";
    if (sat.intersects) {
      if (sat.aInsideB && sat.bInsideA) relationship = "coincident";
      else if (sat.aInsideB || sat.bInsideA) relationship = "contained";
      else if (sat.hasVolume) relationship = "partial_overlap";
      else if (Math.min(...sat.ranks) < 3 && sat.signedSeparation < -tolerance) relationship = "surface_intersection";
      else relationship = "touching";
    }
    const faceContacts = surfaceContacts(a, b, options.includeFaceDistances !== false);
    const surfaceDistance = faceContacts.closest?.distance ?? null;
    const distance = sat.intersects ? 0 : surfaceDistance;
    const coplanar = options.includeCoplanar === false ? [] : coplanarContacts(a, b, coplanarTolerance);
    const gaps = !sat.intersects && distance <= maxGap ? opposingFootprints(a, b, maxGap) : [];
    const freeGap = maxGap > 0 && !gaps[0] ? probedGap(a, b, maxGap) : null;
    return {
      cubeIds: [a.id, b.id],
      relationship,
      distance,
      surfaceDistance,
      nearestVertexPair: options.includeNearestVertices === false ? void 0 : serialContact(nearestVertices(a, b)),
      nearestEdgePair: options.includeNearestEdges === false ? void 0 : serialContact(nearestEdges(a, b)),
      nearestFacePair: serialContact(faceContacts.closest),
      faceDistances: faceContacts.pairs?.map(serialContact),
      intersection: options.includeIntersection === false ? void 0 : {
        ...sat,
        axis: sat.axis ? asArray(sat.axis) : null
      },
      coplanarRisk: options.includeCoplanar === false ? void 0 : coplanar.some((contact) => contact.orientation === "same") ? "potential" : "none",
      coplanarContacts: options.includeCoplanar === false ? void 0 : coplanar.map(serialContact),
      gap: gaps[0] || freeGap ? {
        suitableForFitting: "possible",
        confidence: gaps[0] ? clamp(0.45 + gaps[0].overlapRatio / 2) : 0.64,
        method: gaps[0] ? "opposing_face_footprint" : "open_free_end_samples",
        evidence: serialContact(gaps[0] ?? freeGap)
      } : { suitableForFitting: "undetermined" },
      sharedLowerCorners: sharedLowerCorners(a, b)
    };
  }
  var viewDirections = {
    front: [0, 0, -1],
    back: [0, 0, 1],
    left: [-1, 0, 0],
    right: [1, 0, 0],
    top: [0, 1, 0],
    bottom: [0, -1, 0],
    iso_front_left: [-1, 1, -1],
    iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1]
  };
  function inspectionViews(names = ["front", "left", "top", "iso_front_left", "iso_bottom_left"]) {
    const views2 = names.map((name2) => ({ name: name2, direction: new THREE.Vector3(...viewDirections[name2]).normalize() }));
    const camera = globalThis.Preview?.selected?.camera;
    if (camera?.getWorldDirection) {
      views2.push({
        name: "current",
        direction: camera.getWorldDirection(new THREE.Vector3()).negate(),
        position: camera.isPerspectiveCamera ? camera.getWorldPosition(new THREE.Vector3()) : null
      });
    }
    return views2;
  }
  function faceOpacity(box, face, cache) {
    if (face.enabled === false) return "hidden";
    const nativeFace = box.cube?.faces?.[face.id];
    if (!nativeFace) return "opaque";
    if (nativeFace.enabled === false || nativeFace.texture === null) return "hidden";
    if (cache.has(nativeFace)) return cache.get(nativeFace);
    let opacity = "opaque";
    try {
      const texture = nativeFace.getTexture?.();
      if (texture) {
        const canvas = texture.canvas;
        const uv = nativeFace.uv;
        opacity = "unknown";
        if (canvas?.width && canvas.height && uv?.length === 4) {
          const textureOpacity = [texture.getUVWidth?.(), texture.getUVHeight?.()];
          const width = textureOpacity[0] || texture.uv_width || globalThis.Project?.texture_width || canvas.width;
          const height = textureOpacity[1] || texture.uv_height || globalThis.Project?.texture_height || canvas.height;
          const x0 = Math.floor(Math.min(uv[0], uv[2]) * canvas.width / width);
          const x1 = Math.ceil(Math.max(uv[0], uv[2]) * canvas.width / width);
          const y0 = Math.floor(Math.min(uv[1], uv[3]) * canvas.height / height);
          const y1 = Math.ceil(Math.max(uv[1], uv[3]) * canvas.height / height);
          if (x0 >= 0 && y0 >= 0 && x1 <= canvas.width && y1 <= canvas.height && x1 > x0 && y1 > y0 && (x1 - x0) * (y1 - y0) <= 65536 && !(texture.frameCount > 1) && !box.cube.box_uv) {
            const ctx = texture.ctx || canvas.getContext("2d");
            const readWholeAtlas = canvas.width * canvas.height <= 4194304;
            if (readWholeAtlas && !cache.has(texture)) cache.set(texture, ctx.getImageData(0, 0, canvas.width, canvas.height).data);
            const rgba = readWholeAtlas ? cache.get(texture) : ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
            const first = readWholeAtlas ? y0 * canvas.width + x0 : 0;
            const stride = readWholeAtlas ? canvas.width : x1 - x0;
            let clear = true;
            let solid = true;
            for (let y = 0; y < y1 - y0 && (clear || solid); y++) {
              for (let x = 0; x < x1 - x0 && (clear || solid); x++) {
                const alpha = rgba[(first + y * stride + x) * 4 + 3];
                clear &&= alpha === 0;
                solid &&= alpha === 255;
              }
            }
            opacity = clear ? "hidden" : solid ? "opaque" : "unknown";
          }
        }
      } else if (nativeFace.texture && nativeFace.texture !== true) opacity = "unknown";
    } catch {
      opacity = "unknown";
    }
    cache.set(nativeFace, opacity);
    return opacity;
  }
  function rayHitsBounds(point, direction, bounds, limit2) {
    let near = EPS2;
    let far = limit2;
    for (const axis of xyz) {
      if (Math.abs(direction[axis]) <= EPS2) {
        if (point[axis] < bounds.min[axis] - EPS2 || point[axis] > bounds.max[axis] + EPS2) return false;
        continue;
      }
      const first = (bounds.min[axis] - point[axis]) / direction[axis];
      const second = (bounds.max[axis] - point[axis]) / direction[axis];
      near = Math.max(near, Math.min(first, second));
      far = Math.min(far, Math.max(first, second));
      if (near > far + EPS2) return false;
    }
    return true;
  }
  function viewEvidence(point, scene, views2, cache, accepts = () => true, exclude = [], toward = null) {
    const visibleViews = [];
    const uncertainViews = [];
    for (const view of views2) {
      const direction = view.position ? view.position.clone().sub(point).normalize() : view.direction;
      const limit2 = view.position?.distanceTo(point) ?? Infinity;
      if (toward && Math.abs(direction.dot(toward)) > 0.93) continue;
      const witness = accepts(direction);
      if (!witness) continue;
      let blocked = false;
      let uncertain = witness === "unknown";
      for (const box of scene) {
        if (exclude.includes(box) || box.cube?.visibility === false || !rayHitsBounds(point, direction, box.bounds, limit2)) continue;
        for (const face of box.faces) {
          const facing = face.normal.dot(direction);
          if (facing <= EPS2) continue;
          const t = face.normal.dot(face.center.clone().sub(point)) / facing;
          if (t <= 1e-5 || t >= limit2) continue;
          const opacity = faceOpacity(box, face, cache);
          if (opacity === "hidden") continue;
          const hit = point.clone().addScaledVector(direction, t);
          if (!polygonContains(faceVertices(box, face), hit, face.normal)) continue;
          uncertain ||= opacity === "unknown";
          blocked ||= opacity === "opaque";
          if (blocked) break;
        }
        if (blocked) break;
      }
      if (!blocked) (uncertain ? uncertainViews : visibleViews).push(view.name);
    }
    return { visibleViews, uncertainViews };
  }
  function visibleEdges(box, scene, views2, cache) {
    return box.edges.flatMap((edge) => {
      const [p, q] = indices(edge).map((index) => box.vertices[index]);
      if (p.distanceToSquared(q) <= EPS2 * EPS2) return [];
      const adjacent = box.faces.filter((face) => edge.vertices.every((index) => face.vertices.includes(index)));
      const facing = (direction) => {
        const states = adjacent.filter((face) => face.normal.dot(direction) > EPS2).map((face) => faceOpacity(box, face, cache));
        return states.includes("opaque") ? "opaque" : states.includes("unknown") ? "unknown" : false;
      };
      const evidence = [0.2, 0.5, 0.8].map((t) => viewEvidence(mix(p, q, t), scene, views2, cache, facing));
      const visibleViews = [...new Set(evidence.flatMap((item) => item.visibleViews))];
      const uncertainViews = [...new Set(evidence.flatMap((item) => item.uncertainViews))].filter((view) => !visibleViews.includes(view));
      return visibleViews.length || uncertainViews.length ? [{ edgeId: edge.id, visibleViews, uncertainViews }] : [];
    });
  }
  function freeEndFace(box, pivot = lowerPivotCorner(box)) {
    if (!pivot) return null;
    const widthAxis = box.dimensions.x >= box.dimensions.z ? 0 : 2;
    const bit = 1 << widthAxis;
    const end = pivot.index ^ bit;
    const face = box.faces.find((item) => item.vertices.every((index) => (index & bit) === (end & bit)));
    return { face, lower: end, upper: end ^ 2, widthAxis };
  }
  function probedGap(a, b, maxGap) {
    const endA = freeEndFace(a);
    const endB = freeEndFace(b);
    if (!endA || !endB || endA.face.enabled === false || endB.face.enabled === false) return null;
    const samples = [0.05, 0.2, 0.5, 0.8, 0.95].map((t) => {
      const pointA = mix(a.vertices[endA.lower], a.vertices[endA.upper], t);
      const pointB = mix(b.vertices[endB.lower], b.vertices[endB.upper], t);
      const midpoint2 = mix(pointA, pointB, 0.5);
      return { pointA, pointB, midpoint: midpoint2, distance: pointA.distanceTo(pointB) };
    });
    const witness = samples.find(({ pointA, pointB, distance, midpoint: midpoint2 }) => distance > EPS2 && distance <= maxGap && pointBoxDepth(a, midpoint2) < -EPS2 && pointBoxDepth(b, midpoint2) < -EPS2 && Math.max(endA.face.normal.dot(pointB.clone().sub(pointA)), endB.face.normal.dot(pointA.clone().sub(pointB))) >= -EPS2);
    if (!witness) return null;
    const { midpoint, ...sample2 } = witness;
    return { ...sample2, a: endA.face.id, b: endB.face.id, samples: samples.map((item) => item.distance) };
  }
  function exteriorWitness(a, b, threshold, scene, views2, cache) {
    let best;
    for (const edge of a.edges) {
      for (const face of b.faces) {
        const [first, second] = edge.vertices.map((index2) => a.vertices[index2]);
        const d0 = face.normal.dot(first.clone().sub(face.center));
        const d1 = face.normal.dot(second.clone().sub(face.center));
        const distance = Math.max(d0, d1);
        if (Math.min(d0, d1) >= -threshold || distance <= threshold || best && distance < best.distance * 0.75) continue;
        const hit = segmentPlane(first, second, face);
        if (!hit || !polygonContains(faceVertices(b, face), hit, face.normal)) continue;
        const opacity = faceOpacity(b, face, cache);
        if (opacity === "hidden") continue;
        const point = d0 > d1 ? first : second;
        const index = d0 > d1 ? edge.vertices[0] : edge.vertices[1];
        const nearPoint = mix(hit, point, 0.84);
        const incident = a.faces.filter((source) => edge.vertices.every((index2) => source.vertices.includes(index2)));
        const accepts = (direction) => {
          if (face.normal.dot(direction) <= 0.2) return false;
          const states = incident.filter((item) => item.normal.dot(direction) > 0.05).map((item) => faceOpacity(a, item, cache));
          if (opacity === "opaque" && states.includes("opaque")) return "opaque";
          return states.some((state) => state !== "hidden") ? "unknown" : false;
        };
        const visibility = viewEvidence(nearPoint, scene, views2, cache, accepts);
        const visibleCount = visibility.visibleViews.length + visibility.uncertainViews.length * 0.4;
        if (!visibleCount) continue;
        const ratio = hit.distanceTo(point) / Math.max(first.distanceTo(second), EPS2);
        const scale = Math.min(boxScale(a), boxScale(b));
        const adjacentShort = [1, 2, 4].some((bit) => {
          const length = a.vertices[index ^ bit].distanceTo(point);
          return length > EPS2 && length < scale * 0.3;
        });
        const score = visibleCount * (1 + Math.min(distance / Math.max(scale, EPS2), 1));
        if (!best || score > best.score) best = {
          edge: edge.id,
          face: face.id,
          vertex: `v${index}`,
          point,
          hit,
          distance,
          edgeFraction: ratio,
          narrow: adjacentShort,
          ...visibility,
          score
        };
      }
    }
    return best;
  }
  function* nearbyPairs(boxes, gap) {
    const ordered = [...boxes].sort((a, b) => a.bounds.min.x - b.bounds.min.x);
    let compared = 0;
    for (let i = 0; i < ordered.length; i++) {
      const a = ordered[i];
      for (let j = i + 1; j < ordered.length && ordered[j].bounds.min.x <= a.bounds.max.x + gap; j++) {
        if (++compared % 256 === 0) yield;
        const b = ordered[j];
        if (boundsDistance(a.bounds, b.bounds) <= gap) yield [a, b];
      }
    }
  }
  function sameUV(a, b) {
    const signature = (cube) => JSON.stringify([
      cube.box_uv,
      cube.uv_offset,
      cube.mirror_uv,
      Object.entries(cube.faces ?? {}).sort(([x], [y]) => x.localeCompare(y)).map(([id, face]) => [id, face.texture, face.uv, face.rotation])
    ]);
    return a.cube && b.cube ? signature(a.cube) === signature(b.cube) : void 0;
  }
  function* scanModelGeometry(boxes, kind, options) {
    const { tolerance = EPS2, coplanarTolerance = 0.01, maxGap = 0.5, minFeature = 0.02 } = options;
    const views2 = inspectionViews(options.views);
    const scene = options.scene ?? boxes;
    const cache = /* @__PURE__ */ new Map();
    const issues = [];
    const summary2 = {
      checkedCubes: boxes.length,
      checkedPairs: 0,
      suspectedProtrusions: 0,
      coplanarPairs: 0,
      suspectedGaps: 0,
      overlapWithoutExteriorEvidence: 0
    };
    const neighbours = new Map(boxes.map((box) => [box, { connected: false, closest: null }]));
    const add2 = (type, confidence, pair, point, visibility, evidence, suggestedFixes = []) => {
      const cubeIds = pair.map((box) => box.id);
      const external = type === "external_protrusion" || type === "external_intersection";
      const primaryCubeIds = external || type === "possibly_detached" ? cubeIds.slice(0, 1) : cubeIds;
      const features = pair.map((box, index) => ({
        cubeId: box.id,
        cubeName: box.cube?.name ?? null,
        boneName: box.cube?.parent?.name ?? null,
        ...external ? index === 0 ? { edge: evidence.edge, vertex: evidence.vertex } : { face: evidence.face } : { face: index === 0 ? evidence.a ?? null : evidence.b ?? null }
      }));
      issues.push({
        type,
        severity: confidence >= 0.7 ? "warning" : "info",
        confidence: +confidence.toFixed(2),
        cubeIds,
        worldPosition: asArray(point),
        affectedViews: visibility?.visibleViews ?? [],
        uncertainViews: visibility?.uncertainViews ?? [],
        attribution: { method: "geometry_witness", primaryCubeIds, relatedCubeIds: cubeIds.filter((id) => !primaryCubeIds.includes(id)), features },
        evidence,
        suggestedFixes
      });
    };
    const searchRadius = kind === "z_fighting" ? coplanarTolerance : kind === "gaps" ? maxGap : tolerance;
    for (const pair of nearbyPairs(boxes, searchRadius)) {
      if (!pair) {
        yield;
        continue;
      }
      const [a, b] = pair;
      if (++summary2.checkedPairs % 16 === 0) yield;
      const sat = separatingAxes(a, b, tolerance);
      if (kind === "z_fighting") {
        let count = 0;
        for (const contact of coplanarContacts(a, b, coplanarTolerance)) {
          if (contact.orientation === "opposite" && sat.ranks.every((rank) => rank === 3)) continue;
          const aFace = a.faces.find((face) => face.id === contact.a);
          const bFace = b.faces.find((face) => face.id === contact.b);
          const opacities = [faceOpacity(a, aFace, cache), faceOpacity(b, bFace, cache)];
          if (opacities.includes("hidden") || contact.overlapRatio < 1e-3) continue;
          const direction = (vector2) => aFace.normal.dot(vector2) > 0.1 && (contact.orientation === "opposite" || bFace.normal.dot(vector2) > 0.1) && (opacities.includes("unknown") ? "unknown" : "opaque");
          const visibility = viewEvidence(contact.point, scene, views2, cache, direction, [a, b]);
          if (!visibility.visibleViews.length && !visibility.uncertainViews.length) continue;
          count++;
          const confidence = visibility.visibleViews.length ? contact.kind === "coplanar" ? 0.96 : 0.77 : 0.54;
          add2("z_fighting", confidence, [a, b], contact.point, visibility, { ...serialContact(contact), opacities }, ["adjust_inflate"]);
        }
        if (count) summary2.coplanarPairs++;
      } else if (kind === "gaps") {
        if (sat.intersects) neighbours.get(a).connected = neighbours.get(b).connected = true;
        const footprint = sat.intersects ? null : opposingFootprints(a, b, maxGap)[0];
        const free = footprint ? null : probedGap(a, b, maxGap);
        if (!footprint && !free) continue;
        const witness = footprint ?? free;
        const pointA = footprint?.point ?? free.pointA;
        const pointB = witness.pointB;
        const direction = pointB.clone().sub(pointA).normalize();
        const midpoint = mix(pointA, pointB, 0.5);
        if (pointBoxDepth(a, midpoint) > EPS2 || pointBoxDepth(b, midpoint) > EPS2) continue;
        const endStates = [
          faceOpacity(a, a.faces.find((face) => face.id === witness.a), cache),
          faceOpacity(b, b.faces.find((face) => face.id === witness.b), cache)
        ];
        if (endStates.includes("hidden")) continue;
        const visibility = viewEvidence(midpoint, scene, views2, cache, () => "opaque", [], direction);
        if (!visibility.visibleViews.length && !visibility.uncertainViews.length) continue;
        const distance = pointA.distanceTo(pointB);
        const confidence = visibility.visibleViews.length && !endStates.includes("unknown") ? footprint ? 0.68 + footprint.overlapRatio * 0.17 : 0.57 : 0.44;
        summary2.suspectedGaps++;
        const evidence = {
          method: footprint ? "opposing_face_footprint" : "free_end_samples",
          distance,
          ...serialContact(witness),
          endStates
        };
        add2("gap", confidence, [a, b], midpoint, visibility, evidence, ["review_intent", "fit_gap_cube"]);
        for (const [box, other] of [[a, b], [b, a]]) {
          const state = neighbours.get(box);
          if (!state.closest || distance < state.closest.distance) state.closest = {
            other,
            distance,
            midpoint,
            visibility,
            pointA: box === a ? pointA : pointB,
            pointB: box === a ? pointB : pointA,
            a: box === a ? witness.a : witness.b,
            b: box === a ? witness.b : witness.a
          };
        }
      } else if (sat.hasVolume || sat.intersects && sat.aInsideB && sat.bInsideA) {
        if (sat.aInsideB && sat.bInsideA) {
          const identicalUV = sameUV(a, b);
          add2(
            "duplicate_geometry",
            identicalUV ? 0.98 : 0.8,
            [a, b],
            a.center,
            null,
            { matchingVolume: true, identicalUV },
            ["review_duplicate"]
          );
          continue;
        }
        if (sat.aInsideB || sat.bInsideA) {
          summary2.overlapWithoutExteriorEvidence++;
          continue;
        }
        const witnesses = [[a, b], [b, a]].map(([first2, second2]) => ({
          first: first2,
          second: second2,
          witness: exteriorWitness(first2, second2, minFeature, scene, views2, cache)
        }));
        const match = witnesses.filter((item) => item.witness && (kind !== "silhouette" || item.witness.narrow && item.witness.edgeFraction < 0.65)).sort((x, y) => y.witness.score - x.witness.score)[0];
        if (!match) {
          summary2.overlapWithoutExteriorEvidence++;
          continue;
        }
        summary2.suspectedProtrusions++;
        const { first, second, witness } = match;
        const corners2 = sharedLowerCorners(first, second);
        const confidence = witness.visibleViews.length ? (corners2.length ? 0.53 : 0.62) + Math.min(witness.visibleViews.length, 3) * 0.06 : 0.42;
        add2(
          kind === "silhouette" ? "external_protrusion" : "external_intersection",
          confidence,
          [first, second],
          witness.point,
          witness,
          {
            edge: witness.edge,
            face: witness.face,
            vertex: witness.vertex,
            crossingPosition: asArray(witness.hit),
            protrusion: witness.distance,
            edgeFraction: witness.edgeFraction,
            penetrationDepth: sat.penetrationDepth,
            sharedLowerCorners: corners2
          },
          ["review_intent", "shorten_source", "fit_gap_cube"]
        );
      }
    }
    if (kind === "gaps") {
      for (const [box, state] of neighbours) {
        if (!state.connected && state.closest?.distance >= minFeature && state.closest.other) {
          const { other, distance, midpoint, visibility, ...endpoints3 } = state.closest;
          add2(
            "possibly_detached",
            0.52,
            [box, other],
            midpoint,
            visibility,
            { ...serialContact(endpoints3), closestSupportedConnection: distance, distance, inspectedRadius: maxGap },
            ["review_intent"]
          );
        }
      }
    }
    if (kind === "silhouette") {
      for (const [index, box] of boxes.entries()) {
        if (index && index % 32 === 0) yield;
        const size = box.dimensions.toArray();
        if (Math.max(...size) > minFeature * 3) continue;
        const visibility = viewEvidence(box.center, scene, views2, cache, () => true, [box]);
        add2(
          "small_fragment",
          visibility.visibleViews.length ? 0.49 : 0.59,
          [box],
          box.center,
          visibility,
          { dimensions: size, threshold: minFeature * 3 },
          ["review_intent"]
        );
      }
    }
    issues.sort((a, b) => b.confidence - a.confidence);
    return { summary: { ...summary2, issues: issues.length }, issues };
  }
  function inspectModelGeometry(boxes, kind, options = {}) {
    const scan = scanModelGeometry(boxes, kind, options);
    let step = scan.next();
    while (!step.done) step = scan.next();
    return step.value;
  }
  function yieldInspection() {
    if (globalThis.scheduler?.postTask) return globalThis.scheduler.postTask(() => {
    }, { priority: "background" });
    return new Promise((resolve2) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        port1.close();
        port2.close();
        resolve2();
      };
      port2.postMessage(null);
    });
  }
  async function runCancellableInspection(scan, signal, project4, revision) {
    function checkState() {
      if (signal.aborted) throw modelError("INSPECTION_CANCELLED", "\u5DF2\u53D6\u6D88\u6A21\u578B\u68C0\u67E5\u3002");
      if (Project !== project4 || projectState().revision !== revision) {
        throw modelError("INSPECTION_STALE", "\u68C0\u67E5\u671F\u95F4\u5DE5\u7A0B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u8FD0\u884C\u68C0\u67E5\u3002");
      }
    }
    checkState();
    let start = performance.now();
    let step = scan.next();
    while (!step.done) {
      if (performance.now() - start >= 12) {
        await yieldInspection();
        checkState();
        start = performance.now();
      }
      step = scan.next();
    }
    checkState();
    return step.value;
  }
  function sceneGeometry(cubes, args) {
    const targets = new Set(cubes);
    const candidateCubes = (globalThis.Cube?.all ?? []).filter((cube) => cube.visibility !== false && !targets.has(cube));
    return [...cubes, ...candidateCubes].map((cube) => geometryFor(cube, args));
  }
  function diagnosticPreview(data, cubes, args, extra) {
    try {
      const views2 = args.views || (data.issues ? ["front", "right", "iso_front_left", "iso_bottom_left"] : void 0);
      const preview2 = renderComponent(cubes, {
        views: views2,
        pose: args.pose,
        objectIds: data.issues ? true : void 0,
        contextMode: data.issues ? "normal" : void 0
      }, extra);
      if (data.issues) {
        data.issues = attributeIssuesToPreview(data.issues, preview2.previewId);
        data.preview = {
          previewId: preview2.previewId,
          framing: preview2.framing,
          pixelOrigin: preview2.pixelOrigin,
          objectVisibility: preview2.objectVisibility
        };
      }
      return imageResponse(data, [preview2]);
    } catch (error) {
      return { ...data, previewWarning: { code: error.code ?? "RENDER_FAILED", message: error.message } };
    }
  }
  function imageResponse(data, previews) {
    const images = previews.flatMap((preview2) => preview2.images?.length ? preview2.images : [preview2]);
    const content = [{ type: "text", text: JSON.stringify(data) }];
    for (const { image } of images) {
      const match = /^data:(image\/[^;]+);base64,([\s\S]+)$/.exec(image ?? "");
      if (match) content.push({ type: "image", mimeType: match[1], data: match[2] });
    }
    return content.length > 1 ? { content } : data;
  }
  function relationshipTool(args) {
    const cubes = resolveCubes(args.ids, { includeChildren: args.includeChildren });
    if (cubes.length < 2) throw modelError("INSUFFICIENT_CUBES", "\u81F3\u5C11\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u65B9\u5757\u3002");
    const scene = args.includeVisibility ? sceneGeometry(cubes, args) : cubes.map((cube) => geometryFor(cube, args));
    const boxes = scene.slice(0, cubes.length);
    const offset = args.offset ?? 0;
    const limit2 = args.limit ?? 15;
    const totalPairs = boxes.length * (boxes.length - 1) / 2;
    const pairs = [];
    const cache = /* @__PURE__ */ new Map();
    const views2 = args.includeVisibility ? inspectionViews(args.views) : [];
    const edgeCache = /* @__PURE__ */ new Map();
    const edges = (box) => {
      if (!edgeCache.has(box)) edgeCache.set(box, visibleEdges(box, scene, views2, cache));
      return edgeCache.get(box);
    };
    let index = 0;
    for (let i = 0; i < boxes.length && pairs.length < limit2; i++) {
      for (let j = i + 1; j < boxes.length && pairs.length < limit2; j++) {
        if (index++ < offset) continue;
        const a = boxes[i];
        const b = boxes[j];
        const pair = inspectBoxPair(a, b, args);
        if (args.includeVisibility) {
          pair.visibility = { method: "face_sampling_and_scene_rays", edges: { [a.id]: edges(a), [b.id]: edges(b) } };
          const witnesses = pair.intersection?.hasVolume ? [[a, b], [b, a]].flatMap(([first, second]) => {
            const witness = exteriorWitness(first, second, 0.02, scene, views2, cache);
            return witness ? [{
              cube: first.id,
              vertex: witness.vertex,
              face: witness.face,
              otherCube: second.id,
              position: asArray(witness.point),
              protrusion: witness.distance,
              visibleViews: witness.visibleViews,
              uncertainViews: witness.uncertainViews
            }] : [];
          }) : [];
          pair.possibleProtrusions = witnesses;
          pair.externalProtrusionRisk = witnesses.length ? "potential" : "undetermined";
        }
        if (pair.gap.suitableForFitting === "possible") pair.suggestions = [{ action: "fit_gap_cube", sources: pair.cubeIds }];
        pairs.push(pair);
      }
    }
    const result = {
      pose: args.pose ?? "viewport",
      cubeIds: boxes.map((box) => box.id),
      totalPairs,
      offset,
      nextOffset: offset + pairs.length < totalPairs ? offset + pairs.length : null,
      pairs
    };
    if (!args.visualize || !pairs.length) return result;
    const shown = new Set(pairs.flatMap((pair) => pair.cubeIds));
    return diagnosticPreview(result, cubes.filter((cube) => shown.has(cube.uuid)), args, { relationships: pairs });
  }
  function inspectionSignature(box) {
    return JSON.stringify([
      box.vertices.map((point) => point.toArray()),
      box.worldPivot.toArray(),
      box.cube?.visibility,
      box.faces.map((face) => face.enabled)
    ]);
  }
  function storeInspectionIssues(issues, pose4, includeInflate, boxes) {
    if (!issues.length) return issues;
    const { revision } = projectState();
    let project4 = INSPECTION_ISSUES.get(Project);
    if (!project4 || project4.revision !== revision) {
      project4 = { revision, issues: /* @__PURE__ */ new Map() };
      INSPECTION_ISSUES.set(Project, project4);
    }
    const index = new Map(boxes.map((box) => [box.id, box]));
    const signatures2 = /* @__PURE__ */ new Map();
    return issues.map((issue) => {
      if (project4.issues.size >= MAX_STORED_ISSUES) project4.issues.delete(project4.issues.keys().next().value);
      const record = { ...issue, issueId: `issue-${THREE.MathUtils.generateUUID()}`, pose: pose4 };
      const witnesses = issue.cubeIds.map((id) => {
        if (!signatures2.has(id)) signatures2.set(id, inspectionSignature(index.get(id)));
        return signatures2.get(id);
      });
      project4.issues.set(record.issueId, { record, witnesses, includeInflate });
      return record;
    });
  }
  function resolveInspectionIssue(issueId) {
    const project4 = typeof Project === "undefined" ? null : INSPECTION_ISSUES.get(Project);
    const issue = project4?.issues.get(issueId);
    if (!issue) throw modelError("ISSUE_NOT_FOUND", "\u627E\u4E0D\u5230\u5F53\u524D\u5DE5\u7A0B\u7684\u68C0\u67E5\u6761\u76EE\uFF0C\u8BF7\u91CD\u65B0\u8FD0\u884C\u68C0\u67E5\u3002");
    const { record, witnesses, includeInflate } = issue;
    if (project4.revision !== projectState().revision || record.cubeIds.some((id, index) => {
      const cube = Cube.all.find((cube2) => cube2.uuid === id);
      return !cube || inspectionSignature(geometryFor(cube, { pose: record.pose, includeInflate })) !== witnesses[index];
    })) throw modelError("ISSUE_STALE", "\u5DE5\u7A0B\u6216\u68C0\u67E5\u59FF\u6001\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u8FD0\u884C\u68C0\u67E5\u53D6\u5F97\u5F53\u524D\u51E0\u4F55\u7684 issueId\u3002");
    return record;
  }
  function checkTool(kind, args, context2) {
    const { signal } = context2 || {};
    if (signal?.aborted) throw modelError("INSPECTION_CANCELLED", "\u5DF2\u53D6\u6D88\u6A21\u578B\u68C0\u67E5\u3002");
    const ignored = new Set((args.ignore ?? []).map((id) => resolveNode(id)));
    const isIgnored = (cube) => {
      for (let node = cube; node && typeof node === "object"; node = node.parent) if (ignored.has(node)) return true;
      return false;
    };
    const cubes = resolveCubes(args.ids, { includeChildren: args.includeChildren, all: !args.ids?.length }).filter((cube) => !isIgnored(cube) && (args.includeHidden || cube.visibility !== false));
    const scene = sceneGeometry(cubes, args);
    const boxes = scene.slice(0, cubes.length);
    const options = { ...args, scene };
    const finish2 = (result) => finishInspection(result, cubes, boxes, args);
    return signal ? runCancellableInspection(scanModelGeometry(boxes, kind, options), signal, Project, projectState().revision).then(finish2) : finish2(inspectModelGeometry(boxes, kind, options));
  }
  function finishInspection(result, cubes, boxes, args) {
    const offset = args.offset ?? 0;
    const limit2 = args.limit ?? 40;
    result.pose = args.pose ?? "viewport";
    result.issues = storeInspectionIssues(result.issues.slice(offset, offset + limit2), result.pose, args.includeInflate, boxes);
    result.visibilityMethod = "finite_geometry_rays_and_texture_alpha_evidence";
    result.nextOffset = offset + result.issues.length < result.summary.issues ? offset + result.issues.length : null;
    if (!args.visualize || !cubes.length) return result;
    const shown = new Set(result.issues.flatMap((issue) => issue.cubeIds));
    const visible = (shown.size ? cubes.filter((cube) => shown.has(cube.uuid)) : cubes).slice(0, 24);
    const colors = { external_protrusion: "#ff4545", external_intersection: "#ab64f7", z_fighting: "#f8d84e", gap: "#58a7ff" };
    const visibleIds = new Set(visible.map((cube) => cube.uuid));
    return diagnosticPreview(result, visible, args, {
      markers: result.issues.filter((issue) => issue.cubeIds.every((id) => visibleIds.has(id))).map((issue) => ({ position: issue.worldPosition, color: colors[issue.type], label: issue.type }))
    });
  }
  function relationshipTools(z) {
    const common = {
      ids: z.array(z.string()).min(1).max(500).optional().describe("\u65B9\u5757\u6216\u9AA8\u9ABC UUID\uFF0C\u4E5F\u53EF\u4F7F\u7528\u552F\u4E00\u540D\u79F0\u3002"),
      includeChildren: z.boolean().optional(),
      visualize: z.boolean().optional(),
      pose: z.enum(["edit", "viewport"]).optional(),
      includeInflate: z.boolean().optional(),
      views: z.array(z.enum(Object.keys(viewDirections))).min(1).max(8).optional(),
      tolerance: z.number().positive().max(0.01).optional(),
      coplanarTolerance: z.number().positive().max(0.25).optional(),
      maxGap: z.number().positive().max(8).optional(),
      offset: z.number().int().nonnegative().optional(),
      limit: z.number().int().min(1).max(100).optional()
    };
    const checkParameters = z.object({
      ...common,
      ignore: z.array(z.string()).max(500).optional(),
      includeHidden: z.boolean().optional(),
      minFeature: z.number().positive().max(1).optional()
    });
    return [{
      name: "inspect_cube_relationships",
      description: "\u6D4B\u91CF\u65B9\u5757\u4E4B\u95F4\u7684\u771F\u5B9E\u8DDD\u79BB\u3001\u6700\u8FD1\u9876\u70B9\u8FB9\u9762\u3001SAT \u76F8\u4EA4\u3001\u5171\u9762\u9762\u79EF\u3001\u5171\u7528\u4E0B\u89D2\u53CA\u53EF\u89C1\u8FB9\u3002",
      parameters: z.object({
        ...common,
        includeNearestVertices: z.boolean().optional(),
        includeNearestEdges: z.boolean().optional(),
        includeFaceDistances: z.boolean().optional(),
        includeIntersection: z.boolean().optional(),
        includeCoplanar: z.boolean().optional(),
        includeVisibility: z.boolean().optional()
      }),
      execute: relationshipTool
    }, ...[
      ["silhouette", "\u68C0\u67E5\u53EF\u89C1\u7684\u7A84\u51F8\u8D77\u3001\u6BDB\u523A\u53CA\u5C3A\u5BF8\u5F02\u5E38\u7684\u5C0F\u5757\u3002"],
      ["intersections", "\u68C0\u67E5\u7591\u4F3C\u53EF\u89C1\u7684\u5916\u90E8\u7A7F\u6A21\u548C\u91CD\u590D\u7ED3\u6784\uFF0C\u5E76\u7EDF\u8BA1\u7F3A\u5C11\u5916\u9732\u8BC1\u636E\u7684\u4EA4\u53E0\u3002"],
      ["z_fighting", "\u68C0\u67E5\u5177\u6709\u53EF\u89C1\u91CD\u5408\u9762\u79EF\u7684\u8FD1\u5171\u9762\u548C\u5171\u9762\u95EA\u70C1\u98CE\u9669\u3002"],
      ["gaps", "\u68C0\u67E5\u6709\u76F8\u5BF9\u7AEF\u9762\u6216\u81EA\u7531\u7AEF\u8BC1\u636E\u7684\u7F1D\u9699\uFF0C\u4EE5\u53CA\u7591\u4F3C\u60AC\u7A7A\u7ED3\u6784\u3002"]
    ].map(([kind, description]) => ({
      name: `inspect_${kind}`,
      description,
      parameters: checkParameters,
      execute: (args, context2) => checkTool(kind, args, context2)
    }))];
  }

  // src/preview.js
  var DIRECTIONS = {
    front: [0, 0, -1],
    back: [0, 0, 1],
    left: [-1, 0, 0],
    right: [1, 0, 0],
    top: [0, 1, 0],
    bottom: [0, -1, 0],
    iso_front_left: [-1, 1, -1],
    iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1]
  };
  var VIEW_ALIASES = { north: "front", south: "back", east: "right", west: "left", isometric: "iso_front_right" };
  var VIEW_LABELS = {
    front: "\u6B63\u9762",
    back: "\u80CC\u9762",
    left: "\u5DE6\u4FA7",
    right: "\u53F3\u4FA7",
    top: "\u9876\u90E8",
    bottom: "\u5E95\u90E8",
    iso_front_left: "\u5DE6\u524D\u7B49\u8F74",
    iso_front_right: "\u53F3\u524D\u7B49\u8F74",
    iso_bottom_left: "\u5DE6\u4E0B\u7B49\u8F74",
    custom: "\u81EA\u5B9A\u4E49"
  };
  var PHASE_LABELS = { before: "\u4FEE\u6539\u524D", after: "\u4FEE\u6539\u540E", difference: "\u53D8\u5316", current: "" };
  var DEFAULT_VIEWS = ["front", "right", "iso_front_right"];
  var MARKERS = ["showPivot", "showVertices", "showEdges", "showFaces", "showLocalAxes", "showNormals"];
  var AXIS_COLORS = ["#ff777a", "#91ed85", "#83adff"];
  var MAX_PIXELS = 32 * 1024 * 1024;
  var MAX_COMPARE_PIXELS = 8 * 1024 * 1024;
  var MAX_BASELINES = 2;
  var BASELINES = /* @__PURE__ */ new Map();
  var PREVIEWS = /* @__PURE__ */ new Map();
  var MAX_CACHED_PIXELS = 16 * 1024 * 1024;
  var MAX_CACHED_PREVIEWS = 12;
  var ID_ALPHA_THRESHOLD = 0.05;
  var EPSILON3 = 1e-6;
  var renderer;
  var BOX_FACES = [
    ["east", [7, 3, 5, 1]],
    ["west", [2, 6, 0, 4]],
    ["up", [2, 3, 6, 7]],
    ["down", [4, 5, 0, 1]],
    ["south", [6, 7, 4, 5]],
    ["north", [3, 2, 1, 0]]
  ];
  function vector(values) {
    return new THREE.Vector3().fromArray(values);
  }
  function fail2(message, code = "INVALID_PREVIEW") {
    throw modelError(code, message);
  }
  function disposeRenderer() {
    if (!renderer) return;
    const previous = renderer;
    renderer = void 0;
    try {
      previous.dispose();
    } finally {
      previous.forceContextLoss();
      previous.domElement.width = previous.domElement.height = 1;
    }
  }
  function resetPreviews() {
    BASELINES.clear();
    PREVIEWS.clear();
    disposeRenderer();
  }
  function getRenderer() {
    if (renderer?.getContext().isContextLost()) disposeRenderer();
    if (!renderer) {
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(1);
      } catch (error) {
        disposeRenderer();
        fail2(`\u65E0\u6CD5\u521D\u59CB\u5316\u79BB\u5C4F WebGL\uFF1A${error.message}`, "PREVIEW_WEBGL_UNAVAILABLE");
      }
    }
    return renderer;
  }
  function canvas2d(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context2 = canvas.getContext("2d", { willReadFrequently: true });
    if (!context2) fail2("\u65E0\u6CD5\u53D6\u5F97\u7528\u4E8E PNG \u5408\u6210\u7684\u753B\u5E03\u3002", "PREVIEW_CANVAS_UNAVAILABLE");
    return context2;
  }
  function png(canvas) {
    const url = canvas.toDataURL("image/png");
    if (!url.startsWith("data:image/png;base64,")) fail2("\u753B\u5E03\u672A\u80FD\u751F\u6210\u6709\u6548 PNG\u3002", "PREVIEW_PNG_FAILED");
    return url;
  }
  function viewName(name2) {
    const view = VIEW_ALIASES[name2] || name2;
    if (view !== "custom" && !Object.hasOwn(DIRECTIONS, view)) fail2(`\u672A\u77E5\u89C6\u89D2 ${name2}\u3002`);
    return view;
  }
  function frameSettings(options, prior) {
    const framing = prior?.framing || options.framing;
    const cell = options.cellSize;
    const width = prior?.width ?? options.width ?? (typeof cell === "number" ? cell : cell?.width) ?? framing?.width ?? 512;
    const height = prior?.height ?? options.height ?? (typeof cell === "number" ? cell : cell?.height) ?? framing?.height ?? 512;
    const requested = options.views || (options.view ? [options.view] : null);
    const defaultViews = options.layout === "single" ? [DEFAULT_VIEWS[0]] : DEFAULT_VIEWS;
    const views2 = (framing ? framing.cameras.map((camera) => camera.view) : requested || defaultViews).map(viewName);
    if (!views2.length || views2.length > 12 || new Set(views2).size !== views2.length) fail2("\u8BF7\u6307\u5B9A 1 \u5230 12 \u4E2A\u4E92\u4E0D\u91CD\u590D\u7684\u89C6\u89D2\u3002");
    if (options.layout === "single" && views2.length > 1) fail2("single \u5E03\u5C40\u53EA\u63A5\u53D7\u4E00\u4E2A\u89C6\u89D2\uFF0C\u591A\u89C6\u89D2\u5355\u56FE\u8BF7\u4F7F\u7528 separate\u3002");
    if (framing && requested && JSON.stringify(requested.map(viewName)) !== JSON.stringify(views2)) {
      fail2("\u56FA\u5B9A\u673A\u4F4D\u7684\u89C6\u89D2\u548C\u672C\u6B21 views \u4E0D\u4E00\u81F4\u3002");
    }
    if (framing && options.projection && options.projection !== framing.projection) fail2("\u56FA\u5B9A\u673A\u4F4D\u7684\u6295\u5F71\u548C\u672C\u6B21 projection \u4E0D\u4E00\u81F4\u3002");
    if (framing && Math.abs(framing.aspect - width / height) > EPSILON3) fail2("\u56FA\u5B9A\u673A\u4F4D\u8981\u6C42\u4F7F\u7528\u539F\u6709\u753B\u5E45\u6BD4\u4F8B\u3002");
    if (![width, height].every((value) => Number.isInteger(value) && value >= 64 && value <= 2048)) {
      fail2("\u5355\u56FE\u5BBD\u9AD8\u987B\u4E3A 64 \u5230 2048 \u4E4B\u95F4\u7684\u6574\u6570\u3002");
    }
    if (views2.length * width * height > MAX_PIXELS) fail2("\u5355\u6B21\u6E32\u67D3\u50CF\u7D20\u8FC7\u591A\uFF0C\u8BF7\u51CF\u5C11\u89C6\u89D2\u6216\u5355\u56FE\u5C3A\u5BF8\u3002");
    return { ...options, framing, views: views2, width, height, projection: framing?.projection || options.projection || "orthographic" };
  }
  function visibleInTree(cube) {
    for (let node = cube; node && typeof node === "object"; node = node.parent) {
      if (node.visibility === false || node.mesh?.visible === false) return false;
    }
    return true;
  }
  function entryForCube(cube, options, role) {
    const shapes = geometryFor(cube, { pose: options.pose, readViewport: true });
    return { cube, geometry: shapes, id: cube.uuid, name: cube.name, parent: cube.parent, role };
  }
  function entryForSpec({ spec, parent }, options, source, index) {
    const cube = source?.cube;
    const complete = cube ? {
      from: cube.from,
      to: cube.to,
      origin: cube.origin,
      rotation: cube.rotation,
      inflate: cube.inflate,
      stretch: cube.stretch,
      rescale: cube.rescale,
      color: cube.color,
      box_uv: cube.box_uv,
      mirror_uv: cube.mirror_uv,
      uv_offset: cube.uv_offset,
      ...spec
    } : { origin: [0, 0, 0], rotation: [0, 0, 0], ...spec };
    if (!complete.from || !complete.to) fail2("\u4E34\u65F6\u65B9\u5757\u9700\u8981 from \u548C to \u5750\u6807\u3002");
    const resolvedParent = typeof parent === "string" && parent !== "root" ? resolveNode(parent) : parent;
    if (resolvedParent && resolvedParent !== "root" && !(resolvedParent instanceof Group)) {
      fail2(`\u4E34\u65F6\u65B9\u5757\u7684\u7236\u8282\u70B9 ${resolvedParent.name || resolvedParent} \u5FC5\u987B\u662F\u9AA8\u9ABC\u3002`);
    }
    const bone = resolvedParent ?? cube?.parent;
    const geometry2 = geometryForSpec(complete, bone, { pose: options.pose });
    return {
      id: source?.id ?? complete.uuid ?? `preview-candidate-${index + 1}`,
      name: complete.name || source?.name || `\u8865\u5757 ${index + 1}`,
      cube,
      spec: complete,
      geometry: geometry2,
      parent: bone,
      role: source ? "target" : "candidate"
    };
  }
  function makeEntries(cubes, settings, extra, hasBaseline) {
    const compare2 = Boolean(settings.compare || hasBaseline);
    const scope = settings.contextMode || settings.mode;
    const contextMode = scope === "normal" || scope === "all" ? "normal" : scope === "ghost" ? "ghost" : "isolate";
    const targets = [...new Set(cubes)].map((cube) => entryForCube(cube, settings, "target"));
    const selected = new Set(targets.map((target) => target.id));
    const neighborCubes = settings.neighbors?.length || extra.neighborIds?.length ? resolveCubes([...settings.neighbors || [], ...extra.neighborIds || []]) : [];
    if (settings.showNeighbors && !settings.neighbors?.length) {
      const focus2 = extra.focusPoints ? new THREE.Box3().setFromPoints(extra.focusPoints) : focusBounds(targets);
      const range = Math.max(focus2.getSize(new THREE.Vector3()).length() * 0.35, 0.1);
      focus2.expandByScalar(range);
      for (const cube of Cube.all) {
        if (selected.has(cube.uuid) || !visibleInTree(cube)) continue;
        const entry = entryForCube(cube, settings, "neighbor");
        if (focus2.intersectsBox(entry.geometry.bounds)) neighborCubes.push(cube);
      }
    }
    const neighbors = new Set(neighborCubes.map((cube) => cube.uuid));
    const context2 = Cube.all.filter((cube) => !selected.has(cube.uuid) && (neighbors.has(cube.uuid) || contextMode !== "isolate" && visibleInTree(cube))).map((cube) => entryForCube(cube, settings, neighbors.has(cube.uuid) ? "neighbor" : contextMode));
    const before = [...context2, ...targets];
    const index = new Map(targets.map((entry) => [entry.id, entry]));
    const replacements = /* @__PURE__ */ new Map();
    for (const replacement of extra.replacements || []) {
      const id = typeof replacement.cube === "string" ? replacement.cube : replacement.cube?.uuid;
      const source = index.get(id);
      if (!source) fail2(`\u4E34\u65F6\u66FF\u6362\u7684\u6E90\u65B9\u5757 ${id || "\uFF08\u7F3A\u5C11 UUID\uFF09"} \u5FC5\u987B\u5305\u542B\u5728 targets \u4E2D\u3002`);
      if (replacements.has(id)) fail2(`\u6E90\u65B9\u5757 ${id} \u6709\u91CD\u590D\u7684\u4E34\u65F6\u66FF\u6362\u3002`);
      replacements.set(id, entryForSpec(replacement, settings, source, 0));
    }
    const after = before.map((entry) => replacements.get(entry.id) || entry);
    const ids = new Set(after.map((entry) => entry.id));
    for (const [index2, candidate] of (extra.candidates || []).entries()) {
      const entry = entryForSpec(candidate, settings, null, index2);
      if (ids.has(entry.id)) fail2(`\u4E34\u65F6\u8865\u5757 UUID ${entry.id} \u91CD\u590D\u3002`);
      ids.add(entry.id);
      after.push(entry);
    }
    const focus = (compare2 && !hasBaseline ? [...before, ...after] : after).filter((entry) => entry.role === "target" || entry.role === "candidate");
    if (!focus.length && !hasBaseline) fail2("\u672A\u627E\u5230\u9884\u89C8\u76EE\u6807\uFF0C\u8BF7\u9009\u62E9\u65B9\u5757\u6216\u4F20\u5165 targets\u3002", "NO_PREVIEW_TARGETS");
    const phases = compare2 ? { ...hasBaseline ? {} : { before }, after } : { current: after };
    return { focus, phases };
  }
  function focusBounds(entries2) {
    const bounds = new THREE.Box3();
    for (const entry of entries2) bounds.union(entry.geometry.bounds);
    return bounds;
  }
  function orientation(direction, up) {
    const outward = vector(direction);
    if (outward.lengthSq() < EPSILON3 ** 2) fail2("\u76F8\u673A\u65B9\u5411\u4E0D\u80FD\u4E3A\u96F6\u5411\u91CF\u3002");
    outward.normalize();
    const vertical = vector(up || [0, 1, 0]);
    const right = vertical.clone().cross(outward);
    if (right.lengthSq() < EPSILON3 ** 2) {
      if (up) fail2("\u81EA\u5B9A\u4E49\u76F8\u673A\u7684\u4E0A\u65B9\u5411\u4E0D\u80FD\u4E0E\u89C6\u7EBF\u5E73\u884C\u3002");
      vertical.set(0, 0, outward.y > 0 ? 1 : -1);
      right.crossVectors(vertical, outward);
    }
    right.normalize();
    return { outward, right, vertical: outward.clone().cross(right) };
  }
  function fitCameras(points, center, settings) {
    const aspect = settings.width / settings.height;
    if (settings.framing) {
      for (const frame of settings.framing.cameras) orientation(frame.direction, frame.up);
      return settings.framing;
    }
    const multiplier = 1 + 2 * (settings.padding ?? 0.15);
    const projection = settings.projection;
    const cameras = settings.views.map((view) => {
      const custom2 = view === "custom" ? settings.customView : void 0;
      if (view === "custom" && !custom2) fail2("custom \u89C6\u89D2\u9700\u8981 customView\u3002");
      const target = custom2?.target ? vector(custom2.target) : center;
      const offset = custom2?.position ? vector(custom2.position).sub(target) : void 0;
      const direction = offset?.toArray() || custom2?.direction || DIRECTIONS[view] || DIRECTIONS.iso_front_right;
      const { outward, right, vertical } = orientation(direction, custom2?.up);
      const fov = custom2?.fov ?? settings.fov ?? 40;
      const tan = Math.tan(fov * Math.PI / 360);
      let span = 0.01;
      let distance = 0.01;
      let depth = 0.01;
      for (const point of points) {
        const relative = point.clone().sub(target);
        const projected = Math.max(Math.abs(relative.dot(right)) / aspect, Math.abs(relative.dot(vertical))) * multiplier;
        const outwardDepth = relative.dot(outward);
        span = Math.max(span, 2 * projected);
        distance = Math.max(distance, outwardDepth + projected / tan);
        depth = Math.max(depth, outwardDepth);
      }
      return {
        view,
        target: target.toArray(),
        direction: outward.toArray(),
        up: vertical.toArray(),
        fov,
        span: custom2?.span ?? span,
        distance: offset?.length() ?? (projection === "perspective" ? distance + 0.01 : depth + 64),
        fixed: projection === "perspective" ? Boolean(offset) : custom2?.span !== void 0
      };
    });
    if (settings.uniformScale !== false) {
      const span = Math.max(...cameras.map((frame) => frame.span));
      const planeSpan = Math.max(...cameras.map((frame) => frame.distance * 2 * Math.tan(frame.fov * Math.PI / 360)));
      for (const frame of cameras) {
        if (frame.fixed) continue;
        frame.span = span;
        if (projection === "perspective") frame.distance = planeSpan / (2 * Math.tan(frame.fov * Math.PI / 360));
      }
    }
    return { projection, aspect, width: settings.width, height: settings.height, cameras: cameras.map(({ fixed, ...frame }) => frame) };
  }
  function makeCamera(frame, framing, depthPoints) {
    const { aspect, projection } = framing;
    const { distance, span, fov } = frame;
    if (!(distance > 0) || !(span > 0) || !(fov >= 5 && fov <= 120)) fail2(`\u89C6\u89D2 ${frame.view} \u7684\u673A\u4F4D\u53C2\u6570\u65E0\u6548\u3002`);
    const { outward, vertical } = orientation(frame.direction, frame.up);
    const target = vector(frame.target);
    const position = target.clone().addScaledVector(outward, distance);
    let far = frame.far ?? distance + 64;
    let near = frame.near ?? (projection === "orthographic" ? 0 : Math.max(1e-5, distance * 1e-6));
    const distanceFromWorldOrigin = position.dot(outward);
    for (const point of depthPoints) {
      const depth = distanceFromWorldOrigin - point.dot(outward);
      if (frame.far === void 0) far = Math.max(far, depth + 2);
      if (frame.near === void 0 && projection === "orthographic") near = Math.min(near, depth - 2);
    }
    if (far <= near || projection === "perspective" && near <= 0) fail2(`\u89C6\u89D2 ${frame.view} \u7684\u88C1\u526A\u9762\u65E0\u6548\u3002`);
    const camera = projection === "perspective" ? new THREE.PerspectiveCamera(fov, aspect, near, far) : new THREE.OrthographicCamera(-span * aspect / 2, span * aspect / 2, span / 2, -span / 2, near, far);
    camera.position.copy(position);
    camera.up.copy(vertical);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    return camera;
  }
  function createResources() {
    const owned = /* @__PURE__ */ new Set();
    const owns3 = (resource) => {
      owned.add(resource);
      return resource;
    };
    return {
      owns: owns3,
      materialCopies: /* @__PURE__ */ new Map(),
      textures: /* @__PURE__ */ new Map(),
      nativeGeometry: /* @__PURE__ */ new Map(),
      textureVersions: /* @__PURE__ */ new WeakMap(),
      release() {
        for (const resource of owned) resource.dispose();
        owned.clear();
      }
    };
  }
  function cloneTexture(texture, resources) {
    if (!resources.textures.has(texture)) {
      let template = texture;
      if (texture.source && THREE.Source) {
        const source = new THREE.Source(texture.source.data);
        source.dataReady = texture.source.dataReady;
        template = Object.assign(Object.create(texture), { source });
      }
      const copy = resources.owns(texture.clone.call(template));
      copy.needsUpdate = true;
      resources.textureVersions.set(copy, [texture.version, texture.source?.version]);
      resources.textures.set(texture, copy);
    }
    return resources.textures.get(texture);
  }
  function cloneMaterial(material, resources, textureMapper) {
    const uniforms = Object.entries(material.uniforms || {});
    const textureUniforms = uniforms.filter(([, uniform]) => uniform.value?.isTexture);
    const source = textureUniforms.length ? Object.assign(Object.create(material), {
      uniforms: Object.fromEntries(uniforms.map(([key, uniform]) => [key, uniform.value?.isTexture ? { ...uniform, value: null } : uniform]))
    }) : material;
    const copy = resources.owns(material.clone.call(source));
    for (const [key, value] of Object.entries(material)) {
      if (value?.isTexture) copy[key] = textureMapper(value);
    }
    for (const [key, uniform] of textureUniforms) copy.uniforms[key].value = textureMapper(uniform.value);
    return copy;
  }
  function wrapMain(source, statements, declaration = "", originalName = "ysmPreviewMain") {
    const original = source.replace(/void\s+main\s*\(\s*(?:void)?\s*\)/, `void ${originalName}()`);
    return `${original}
${declaration}
void main() {
${originalName}();
${statements}
}`;
  }
  function patchMaterial(material, statements, idColor) {
    const varying = "varying float ysmPreviewFaceValue;";
    const patch = (shader) => {
      if (idColor) {
        shader.uniforms.ysmPreviewId = { value: idColor };
        shader.vertexShader = wrapMain(
          shader.vertexShader,
          "ysmPreviewFaceValue = ysmPreviewFace;",
          `attribute float ysmPreviewFace;
${varying}`,
          "ysmPreviewVertex"
        );
      }
      shader.fragmentShader = wrapMain(
        shader.fragmentShader,
        statements,
        idColor ? `uniform vec3 ysmPreviewId;
${varying}` : "",
        idColor ? "ysmPreviewFragment" : "ysmPreviewGhost"
      );
    };
    if (material.isShaderMaterial) patch(material);
    else {
      material.onBeforeCompile = patch;
      material.customProgramCacheKey = () => statements;
    }
  }
  function copyMaterial(material, opacity, resources) {
    if (!material) return null;
    let variants = resources.materialCopies.get(material);
    if (!variants) resources.materialCopies.set(material, variants = /* @__PURE__ */ new Map());
    if (variants.has(opacity)) return variants.get(opacity);
    const copy = cloneMaterial(material, resources, (texture) => cloneTexture(texture, resources));
    if (opacity < 1) {
      copy.opacity *= opacity;
      copy.transparent = true;
      copy.depthWrite = false;
      if (copy.isShaderMaterial) patchMaterial(copy, `gl_FragColor.a *= ${opacity.toFixed(6)};`);
      copy.blending = THREE.NormalBlending;
    }
    variants.set(opacity, copy);
    return copy;
  }
  function getTexture(face, fromSpec) {
    const ref = face?.texture;
    if (ref === null) return void 0;
    if (!fromSpec && face?.getTexture) return face.getTexture();
    const textures = typeof Texture === "undefined" ? void 0 : Texture;
    if (ref && typeof ref === "object") return ref;
    if (typeof ref === "string") return textures?.all.find((texture) => texture.uuid === ref || texture.id === ref);
    if (typeof Format !== "undefined" && Format.single_texture) return textures?.getDefault();
  }
  function faceMaterial(cube, spec, key) {
    const face = spec?.faces?.[key] || cube?.faces?.[key];
    const explicit = spec?.faces?.[key] !== void 0 || spec?.texture !== void 0;
    const texture = getTexture(spec?.faces?.[key] || (spec?.texture !== void 0 ? { texture: spec.texture } : face), explicit);
    return texture?.getMaterial?.() || texture?.material;
  }
  function fallbackMaterial(entry, opacity, resources) {
    const index = entry.spec?.color ?? entry.cube?.color;
    const material = Number.isInteger(index) && typeof Canvas !== "undefined" && Canvas.getEmptyMaterial?.(index);
    if (material) return copyMaterial(material, opacity, resources);
    const color = typeof entry.spec?.color === "string" ? entry.spec.color : entry.role === "candidate" ? "#d8a967" : "#9ba9bc";
    return resources.owns(new THREE.MeshLambertMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, side: THREE.DoubleSide }));
  }
  function nativeGeometry(cube, resources) {
    const source = cube.mesh.geometry;
    if (resources.nativeGeometry.has(source)) return resources.nativeGeometry.get(source);
    const geometry2 = resources.owns(source.clone());
    const highlight = geometry2.getAttribute("highlight");
    if (highlight) highlight.array.fill(0);
    resources.nativeGeometry.set(source, geometry2);
    return geometry2;
  }
  function stagedUV(spec, key, face, texture) {
    const boxSize = spec.to.map((value, axis) => value - spec.from[axis]);
    const [x, y, z] = Format.box_uv_float_size ? boxSize : boxSize.map(Math.floor);
    const [u, v] = spec.uv_offset || [0, 0];
    const faces = {
      east: [0, z, z, z + y],
      west: [z + x, z, 2 * z + x, z + y],
      up: [z + x, z, z, 0],
      down: [z + 2 * x, 0, z + x, z],
      south: [2 * z + x, z, 2 * z + 2 * x, z + y],
      north: [z, z, z + x, z + y]
    };
    let uv = face?.uv || [0, 0, 1, 1];
    if (spec.box_uv) {
      const mirroredKey = key === "east" ? "west" : key === "west" ? "east" : key;
      const [x0, y0, x1, y1] = faces[spec.mirror_uv ? mirroredKey : key];
      uv = spec.mirror_uv ? [u + x1, v + y0, u + x0, v + y1] : [u + x0, v + y0, u + x1, v + y1];
      const mx = Math.sign(uv[2] - uv[0]) / 64;
      const my = Math.sign(uv[3] - uv[1]) / 64;
      uv = [uv[0] + mx, uv[1] + my, uv[2] - mx, uv[3] - my];
    }
    const width = Project.getUVWidth?.(texture) || Project.texture_width || 16;
    const height = Project.getUVHeight?.(texture) || Project.texture_height || 16;
    const frameCount = texture?.frameCount || 1;
    const frame = texture?.currentFrame || 0;
    const [u0, v0, u1, v1] = [
      uv[0] / width,
      1 - (uv[1] / height + frame) / frameCount,
      uv[2] / width,
      1 - (uv[3] / height + frame) / frameCount
    ];
    const slots = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]];
    const rotations = (Math.round((face?.rotation || 0) / 90) % 4 + 4) % 4;
    for (let i = 0; i < rotations; i++) {
      [slots[0], slots[1], slots[2], slots[3]] = [slots[2], slots[0], slots[3], slots[1]];
    }
    return slots;
  }
  function stagedMesh(entry, opacity, resources) {
    const { cube, spec, geometry: shape } = entry;
    const geometry2 = resources.owns(new THREE.BoxGeometry(1, 1, 1));
    const position = geometry2.getAttribute("position");
    const uv = geometry2.getAttribute("uv");
    const oldUV = cube?.mesh?.geometry?.getAttribute("uv");
    const oldFaceUV = cube && oldUV && !spec?.box_uv && spec?.texture === void 0;
    const fields2 = spec || cube;
    const indices2 = [];
    const materials = [];
    let fallback;
    geometry2.clearGroups();
    for (const [index, [key, corners2]] of BOX_FACES.entries()) {
      const slot = index * 4;
      const face = fields2.faces?.[key] || cube?.faces?.[key];
      const faceRef = fields2.faces?.[key] || (fields2.texture !== void 0 ? { texture: fields2.texture } : face);
      const texture = getTexture(faceRef, !cube || faceRef !== cube?.faces?.[key]);
      const slots = !oldFaceUV || spec?.faces?.[key] ? stagedUV(fields2, key, face, texture) : null;
      corners2.forEach((corner, localSlot) => {
        const vertex = shape.localVertices[corner].clone();
        for (const [axis, bit] of [1, 2, 4].entries()) {
          if (corner & bit && shape.localVertices[0].getComponent(axis) === shape.localVertices[bit].getComponent(axis)) {
            vertex.setComponent(axis, vertex.getComponent(axis) + 1e-3);
          }
        }
        position.setXYZ(slot + localSlot, vertex.x, vertex.y, vertex.z);
        const [u, v] = slots ? slots[localSlot] : [oldUV.getX(slot + localSlot), oldUV.getY(slot + localSlot)];
        uv.setXY(slot + localSlot, u, v);
      });
      if (faceRef?.texture === null) continue;
      geometry2.addGroup(indices2.length, 6, materials.length);
      indices2.push(slot, slot + 2, slot + 1, slot + 2, slot + 3, slot + 1);
      const original = faceMaterial(cube, spec, key);
      materials.push(original ? copyMaterial(original, opacity, resources) : fallback ||= fallbackMaterial(entry, opacity, resources));
    }
    geometry2.setIndex(indices2);
    geometry2.setAttribute("highlight", new THREE.BufferAttribute(new Uint8Array(24), 1));
    return new THREE.Mesh(geometry2, materials);
  }
  function meshFor(entry, settings, resources) {
    const { cube, spec, geometry: geometry2, role } = entry;
    const opacity = role === "ghost" || role === "neighbor" ? settings.contextOpacity ?? 0.15 : 1;
    const source = cube?.mesh;
    const nativeMode = !Project.view_mode || Project.view_mode === "textured";
    let mesh;
    if (!spec && nativeMode && source?.geometry && source.material) {
      const material = Array.isArray(source.material) ? source.material.map((item) => copyMaterial(item, opacity, resources)) : copyMaterial(source.material, opacity, resources);
      mesh = new THREE.Mesh(nativeGeometry(cube, resources), material);
      mesh.renderOrder = source.renderOrder;
    } else {
      mesh = stagedMesh(entry, opacity, resources);
    }
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(geometry2.matrix);
    mesh.visible = opacity > 0;
    return mesh;
  }
  function makeScene(entries2, settings, resources) {
    const scene = new THREE.Scene();
    const light = new THREE.DirectionalLight(16777215, 1.2);
    light.position.set(-3, 8, -5);
    scene.add(light, new THREE.AmbientLight(16777215, 1.4));
    const models = /* @__PURE__ */ new Map();
    for (const entry of entries2) {
      const mesh = meshFor(entry, settings, resources);
      scene.add(mesh);
      models.set(entry.id, mesh);
    }
    return { scene, models, entries: entries2 };
  }
  function markerSettings(entry, settings) {
    const overrides = (settings.annotations || []).find((item) => item.cube === entry.id || item.cube === entry.name);
    if (entry.role !== "target" && entry.role !== "candidate" && !overrides) return {};
    const defaults2 = settings.mode === "vertices" ? { showVertices: true, showPivot: true, showLocalAxes: true } : {};
    const parameters = Object.fromEntries(MARKERS.map((key) => [key, overrides?.[key] ?? settings[key] ?? defaults2[key] ?? false]));
    return { ...parameters, vertices: overrides?.vertices, edges: overrides?.edges, faces: overrides?.faces };
  }
  function resolveMarkerEntry(entries2, target) {
    const exact = entries2.find((entry) => entry.id === target);
    if (exact) return exact;
    const named = entries2.filter((entry) => entry.name === target);
    if (named.length > 1) fail2(`\u8BCA\u65AD\u76EE\u6807 ${target} \u91CD\u540D\uFF0C\u8BF7\u4F7F\u7528 UUID\u3002`);
    if (!named.length) fail2(`\u8BCA\u65AD\u76EE\u6807 ${target} \u672A\u5305\u542B\u5728\u9884\u89C8\u4E2D\u3002`);
    return named[0];
  }
  function anchorValue(anchor, entries2) {
    if (Array.isArray(anchor)) return vector(anchor);
    const { geometry: geometry2 } = resolveMarkerEntry(entries2, anchor.cube);
    if (anchor.type === "pivot") return geometry2.worldPivot.clone();
    if (anchor.type === "vertex") {
      const result = geometry2.vertices[Number(anchor.id?.slice(1))];
      if (result && /^v[0-7]$/.test(anchor.id)) return result.clone();
    } else if (anchor.type === "edge") {
      const edge = geometry2.edges.find((item) => item.id === anchor.id);
      if (edge) return geometry2.vertices[edge.vertices[0]].clone().lerp(geometry2.vertices[edge.vertices[1]], 0.5);
    } else if (anchor.type === "face") {
      const face = geometry2.faces.find((item) => item.id === anchor.id);
      if (face) return face.center.clone();
    }
    fail2(`\u65E0\u6548\u7684\u51E0\u4F55\u6807\u8BB0 ${anchor.cube} ${anchor.id || anchor.type}\u3002`);
  }
  function labelPainter(ctx, camera) {
    const { width, height } = ctx.canvas;
    const font = Math.max(10, Math.min(16, Math.floor(Math.min(width, height) / 36)));
    ctx.font = `${font}px sans-serif`;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const used = [];
    const project4 = (point2) => {
      const ndc = point2.clone().project(camera);
      return { x: (ndc.x + 1) * width / 2, y: (1 - ndc.y) * height / 2, z: ndc.z };
    };
    function line(from, to, color, weight = 1.2, dashed = false) {
      const a = project4(from);
      const b = project4(to);
      if (a.z > 1 && b.z > 1 || a.z < -1 && b.z < -1) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.setLineDash(dashed ? [4, 3] : []);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    function point(position, color, radius = 2.6) {
      const pixel = project4(position);
      if (pixel.z < -1 || pixel.z > 1) return;
      ctx.beginPath();
      ctx.arc(pixel.x, pixel.y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    }
    function label(position, text, color) {
      const { x, y, z } = project4(position);
      if (z < -1 || z > 1 || x < 0 || x > width || y < 0 || y > height) return;
      const w = ctx.measureText(text).width + 8;
      const h = font + 5;
      const offsets = [[5, -h - 3], [5, 4], [-w - 5, -h - 3], [-w - 5, 4], [-w / 2, -2 * h], [-w / 2, h + 5]];
      for (const [dx, dy] of offsets) {
        const left = x + dx;
        const top = y + dy;
        if (left < 0 || top < 0 || left + w > width || top + h > height || used.some((rect) => left < rect.left + rect.w && rect.left < left + w && top < rect.top + rect.h && rect.top < top + h)) continue;
        used.push({ left, top, w, h });
        ctx.fillStyle = "rgba(20, 23, 29, 0.87)";
        ctx.fillRect(left, top, w, h);
        ctx.fillStyle = color;
        ctx.textBaseline = "top";
        ctx.fillText(text, left + 4, top + 2);
        return;
      }
    }
    function arrow(from, to, color, text) {
      line(from, to, color, 1.7);
      const a = project4(from);
      const b = project4(to);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      if (b.z < -1 || b.z > 1) return;
      if (Math.hypot(b.x - a.x, b.y - a.y) > 5) {
        ctx.beginPath();
        ctx.moveTo(b.x - 6 * Math.cos(angle - 0.55), b.y - 6 * Math.sin(angle - 0.55));
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(b.x - 6 * Math.cos(angle + 0.55), b.y - 6 * Math.sin(angle + 0.55));
        ctx.stroke();
      }
      if (text) label(to, text, color);
    }
    return { line, point, label, arrow, project: project4 };
  }
  function worldAxesGuide(ctx, camera) {
    const length = Math.max(18, Math.min(ctx.canvas.width, ctx.canvas.height) * 0.075);
    const x = length + 10;
    const y = ctx.canvas.height - length - 10;
    const inverse2 = camera.quaternion.clone().invert();
    ctx.fillStyle = "rgba(20, 23, 29, 0.72)";
    ctx.beginPath();
    ctx.arc(x, y, length + 5, 0, 2 * Math.PI);
    ctx.fill();
    AXIS_COLORS.forEach((color, index) => {
      const direction = new THREE.Vector3().setComponent(index, 1).applyQuaternion(inverse2);
      const endX = x + direction.x * length;
      const endY = y - direction.y * length;
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.textBaseline = "middle";
      ctx.fillText("XYZ"[index], endX + 2, endY - 2);
    });
  }
  function drawAnnotations(ctx, camera, entries2, settings, frame, points) {
    const draw = labelPainter(ctx, camera);
    for (const entry of entries2) {
      const { geometry: geometry2, role } = entry;
      const markers = markerSettings(entry, settings);
      const isTarget = role === "target" || role === "candidate";
      const wireframe = settings.mode === "wireframe" || settings.wireframe;
      const highlighted = isTarget && (settings.highlight || settings.mode === "highlight");
      if (!highlighted && !wireframe && role !== "neighbor" && !Object.values(markers).some(Boolean)) continue;
      const edgeColor = highlighted ? "#ffdc78" : role === "neighbor" ? "#8babb8" : "#8cdcff";
      const length = Math.max(Math.min(geometry2.dimensions.length() * 0.33, frame.span * 0.2), frame.span * 0.045);
      for (const edge of geometry2.edges) {
        const [a, b] = edge.vertices.map((index) => geometry2.vertices[index]);
        const named = (markers.showEdges || markers.edges) && (!markers.edges || markers.edges.includes(edge.id));
        if (named || highlighted || wireframe || role === "neighbor") draw.line(a, b, edgeColor, highlighted ? 2 : 1.2, role === "neighbor");
        if (named) draw.label(a.clone().lerp(b, 0.5), edge.id, edgeColor);
      }
      if (markers.showPivot) {
        draw.point(geometry2.worldPivot, "#ff81dc", 4);
        draw.label(geometry2.worldPivot, "\u67A2\u8F74", "#ffb7e9");
      }
      if (markers.showLocalAxes) {
        geometry2.axes.forEach((axis, index) => draw.arrow(
          geometry2.worldPivot,
          geometry2.worldPivot.clone().addScaledVector(axis, length),
          AXIS_COLORS[index],
          `\u5C40\u90E8 ${"XYZ"[index]}`
        ));
      }
      for (const face of geometry2.faces) {
        if (markers.faces && !markers.faces.includes(face.id)) continue;
        if (markers.showFaces || markers.faces) draw.label(face.center, face.id, "#cfd6ff");
        if (markers.showNormals && (face.area ?? 1) > EPSILON3) {
          draw.arrow(face.center, face.center.clone().addScaledVector(face.normal, length * 0.7), "#b7efff");
        }
      }
      if (markers.showVertices || markers.vertices) {
        for (const [index, vertex] of geometry2.vertices.entries()) {
          const id = `v${index}`;
          if (markers.vertices && !markers.vertices.includes(id)) continue;
          draw.point(vertex, "#f9e49e");
          draw.label(vertex, id, "#fff0bb");
        }
      }
      if (role === "neighbor") draw.label(geometry2.center, entry.name, "#b2d3df");
    }
    if (settings.showWorldAxes) {
      const origin = vector(settings.worldOrigin || [0, 0, 0]);
      const pixel = draw.project(origin);
      if (pixel.x < 8 || pixel.x > ctx.canvas.width - 8 || pixel.y < 8 || pixel.y > ctx.canvas.height - 8 || Math.abs(pixel.z) > 1) {
        worldAxesGuide(ctx, camera);
      } else {
        AXIS_COLORS.forEach((color, index) => {
          const to = origin.clone().setComponent(index, origin.getComponent(index) + frame.span * 0.13);
          draw.arrow(origin, to, color, `\u4E16\u754C ${"XYZ"[index]}`);
        });
      }
    }
    for (const marker of points || []) {
      if (!marker.position?.length) continue;
      const position = vector(marker.position);
      const color = marker.color || "#ffac72";
      draw.point(position, color, 4.3);
      if (marker.label) draw.label(position, marker.label, color);
    }
    for (const measurement of settings.measurements || []) {
      const a = vector(measurement.from);
      const b = vector(measurement.to);
      const color = measurement.color || "#ffc268";
      draw.line(a, b, color, 2, true);
      draw.point(a, color, 3.3);
      draw.point(b, color, 3.3);
      const length = Number(measurement.distance.toFixed(5));
      draw.label(a.clone().lerp(b, 0.5), measurement.label ? `${measurement.label} ${length}` : String(length), color);
    }
  }
  function collectMeasurements(entries2, settings, relationships) {
    const requests = settings.nearestContacts;
    const targets = entries2.filter((entry) => entry.role === "target" || entry.role === "candidate" || entry.role === "neighbor");
    const automatic = targets.length >= 2 ? [{ a: targets[0].id, b: targets[1].id }] : [];
    const pairs = requests === true ? automatic : requests || [];
    const contacts = pairs.filter(({ a, b }) => !settings.beforeId || [a, b].every((id) => entries2.some((entry) => entry.id === id || entry.name === id))).map(({ a, b, type = "face" }) => {
      const first = resolveMarkerEntry(entries2, a);
      const second = resolveMarkerEntry(entries2, b);
      if (first === second) fail2("\u6700\u8FD1\u63A5\u89E6\u70B9\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u7684\u65B9\u5757\u3002");
      const pair = inspectBoxPair(first.geometry, second.geometry, {
        includeFaceDistances: false,
        includeCoplanar: false,
        includeIntersection: false,
        includeNearestVertices: type === "vertex",
        includeNearestEdges: type === "edge",
        maxGap: 0
      });
      return {
        cubes: [first.id, second.id],
        type,
        ...type === "vertex" ? pair.nearestVertexPair : type === "edge" ? pair.nearestEdgePair : pair.nearestFacePair
      };
    });
    for (const pair of relationships || []) {
      const closest = pair.nearestFacePair || pair.nearestEdgePair || pair.nearestVertexPair;
      if (closest) contacts.push({ cubes: pair.cubeIds, ...closest });
    }
    const lines = contacts.filter((contact) => contact.pointA && contact.pointB).map((contact) => ({
      from: contact.pointA,
      to: contact.pointB,
      label: `\u6700\u8FD1 ${contact.a}\u2013${contact.b}`,
      color: "#ffb486"
    }));
    const measurements = [];
    for (const measurement of [...settings.measurements || [], ...lines]) {
      if ((settings.beforeId || settings.compare) && [measurement.from, measurement.to].some((anchor) => !Array.isArray(anchor) && !entries2.some((entry) => anchor.cube === entry.id || anchor.cube === entry.name))) continue;
      const from = anchorValue(measurement.from, entries2);
      const to = anchorValue(measurement.to, entries2);
      measurements.push({ ...measurement, from: from.toArray(), to: to.toArray(), distance: from.distanceTo(to) });
    }
    return { contacts, measurements };
  }
  function buildIdPass(stage2, resources) {
    const materials = /* @__PURE__ */ new Map();
    const ids = [null];
    const metadata = /* @__PURE__ */ new Map();
    for (const entry of stage2.entries) {
      const mesh = stage2.models.get(entry.id);
      metadata.set(entry.id, {
        cubeId: entry.id,
        cubeName: entry.name,
        boneId: entry.parent?.uuid ?? null,
        boneName: entry.parent?.name ?? null,
        role: entry.role
      });
      if (entry.role === "ghost" || entry.role === "neighbor" || !mesh.visible) {
        materials.set(mesh, null);
        continue;
      }
      const index = ids.push(entry.id) - 1;
      if (index > 16777215) fail2("\u65B9\u5757\u6570\u91CF\u8D85\u8FC7\u53EF\u89C1\u6027\u5206\u6790\u7684\u4E0A\u9650\u3002");
      const geometry2 = mesh.geometry;
      if (!geometry2.getAttribute("ysmPreviewFace")) {
        const count = geometry2.getAttribute("position").count;
        const values = Float32Array.from({ length: count }, (_, slot) => count === 24 ? (1 + Math.floor(slot / 4)) / 255 : 0);
        geometry2.setAttribute("ysmPreviewFace", new THREE.BufferAttribute(values, 1));
      }
      const color = new THREE.Vector3(index & 255, index >>> 8 & 255, index >>> 16 & 255).multiplyScalar(1 / 255);
      const copies = /* @__PURE__ */ new Map();
      const wrap = (original) => {
        if (!original) return original;
        if (copies.has(original)) return copies.get(original);
        const copy = cloneMaterial(original, resources, (texture) => texture);
        copy.blending = THREE.NoBlending;
        copy.depthTest = copy.depthWrite = true;
        copy.transparent = false;
        copy.toneMapped = copy.dithering = copy.premultipliedAlpha = false;
        patchMaterial(copy, `if (gl_FragColor.a < ${ID_ALPHA_THRESHOLD}) discard;
                gl_FragColor = vec4(ysmPreviewId, ysmPreviewFaceValue);`, color);
        copies.set(original, copy);
        return copy;
      };
      materials.set(mesh, Array.isArray(mesh.material) ? mesh.material.map(wrap) : wrap(mesh.material));
    }
    return { ids, materials, metadata };
  }
  function idPixels(engine, stage2, target, camera, only) {
    const originals = [];
    const gl = engine.getContext();
    const dither = gl.isEnabled(gl.DITHER);
    const { width, height } = target;
    const pixels = new Uint8Array(width * height * 4);
    try {
      for (const [mesh, material] of stage2.pass.materials) {
        originals.push([mesh, mesh.material, mesh.visible]);
        if (material && (!only || only === mesh)) mesh.material = material;
        else mesh.visible = false;
      }
      gl.disable(gl.DITHER);
      engine.setClearColor(0, 0);
      engine.setRenderTarget(target);
      engine.clear();
      engine.render(stage2.scene, camera);
      engine.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
      if (dither) gl.enable(gl.DITHER);
      engine.setRenderTarget(null);
      for (const [mesh, material, visible] of originals) {
        mesh.material = material;
        mesh.visible = visible;
      }
    }
    return pixels;
  }
  function objectNumber(mask, offset) {
    return mask[offset] | mask[offset + 1] << 8 | mask[offset + 2] << 16;
  }
  function pixelOffset(frame, x, y) {
    return 4 * (x + (frame.height - y - 1) * frame.width);
  }
  function pixelObject(frame, x, y) {
    return frame.ids[objectNumber(frame.mask, pixelOffset(frame, x, y))];
  }
  function pixelFace(frame, x, y) {
    return frame.mask[pixelOffset(frame, x, y) + 3] - 1;
  }
  function summarizePixel(region, x, y) {
    region.pixels++;
    if (!region.bounds) region.bounds = [x, y, x, y];
    else {
      const bounds = region.bounds;
      bounds[0] = Math.min(x, bounds[0]);
      bounds[1] = Math.min(y, bounds[1]);
      bounds[2] = Math.max(x, bounds[2]);
      bounds[3] = Math.max(y, bounds[3]);
    }
  }
  function objectVisibility(frame, stage2, engine, target, camera, settings) {
    const areas = frame.ids.map(() => ({ pixels: 0, bounds: null }));
    const { width, height, mask } = frame;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const id = objectNumber(mask, pixelOffset(frame, x, y));
        if (id) summarizePixel(areas[id], x, y);
      }
    }
    const byCube = frame.ids.slice(1).map((id, index) => {
      const { pixels, bounds } = areas[index + 1];
      return { ...stage2.pass.metadata.get(id), visiblePixels: pixels, bounds, viewportFraction: pixels / (width * height) };
    });
    const occlusionTargets = new Set(settings.occlusionTargets || []);
    for (const cube of byCube) {
      if (!occlusionTargets.has(cube.cubeId)) continue;
      const alone = idPixels(engine, stage2, target, camera, stage2.models.get(cube.cubeId));
      let projectedPixels = 0;
      const counts = /* @__PURE__ */ new Map();
      for (let i = 0; i < alone.length; i += 4) {
        if (!objectNumber(alone, i)) continue;
        projectedPixels++;
        const front = frame.ids[objectNumber(mask, i)];
        if (front && front !== cube.cubeId) counts.set(front, (counts.get(front) || 0) + 1);
      }
      Object.assign(cube, {
        projectedPixels,
        visibleFraction: projectedPixels ? cube.visiblePixels / projectedPixels : null,
        occludedBy: [...counts].sort((a, b) => b[1] - a[1]).map(([cubeId, pixels]) => ({ cubeId, pixels }))
      });
    }
    return { cubes: byCube, excludedCubeIds: [...stage2.pass.metadata.keys()].filter((id) => !stage2.pass.materials.get(stage2.models.get(id))) };
  }
  function pickGeometrySnapshot(stage2) {
    const snapshots2 = /* @__PURE__ */ new Map();
    for (const entry of stage2.entries) {
      const mesh = stage2.models.get(entry.id);
      if (!stage2.pass.materials.get(mesh)) continue;
      const position = mesh.geometry.getAttribute("position");
      const faceSlots = position.count === 24 ? Array.from({ length: 24 }, (_, index) => new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrix)) : [];
      snapshots2.set(entry.id, {
        ...stage2.pass.metadata.get(entry.id),
        faceSlots,
        vertices: entry.geometry.renderVertices || entry.geometry.vertices,
        edges: entry.geometry.edges
      });
    }
    return snapshots2;
  }
  function signatures(entries2, models, resources) {
    return new Map(entries2.map((entry) => {
      const mesh = models.get(entry.id);
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const maps = materials.map((material) => {
        const textures = Object.values(material?.uniforms || {}).map((uniform) => uniform.value).filter((value) => value?.isTexture);
        if (!textures.length && material?.map) textures.push(material.map);
        return textures.map((map) => [map.name, resources.textureVersions.get(map)]);
      });
      const uv = mesh.geometry.getAttribute("uv");
      return [entry.id, {
        geometry: JSON.stringify([
          entry.parent?.uuid,
          entry.geometry.vertices.map((point) => point.toArray()),
          entry.geometry.worldPivot.toArray(),
          entry.geometry.axes.map((axis) => axis.toArray())
        ]),
        appearance: JSON.stringify([
          entry.name,
          entry.role,
          Object.entries(entry.spec?.faces || entry.cube?.faces || {}).map(([key, face]) => [key, face?.texture, face?.rotation, face?.uv]),
          entry.spec?.color ?? entry.cube?.color,
          entry.spec?.texture,
          maps,
          uv?.array && [...uv.array],
          mesh.geometry.index?.array && [...mesh.geometry.index.array]
        ])
      }];
    }));
  }
  var DIFFERENCE_COLORS = {
    image: [255, 213, 94],
    silhouetteAdded: [88, 222, 154],
    silhouetteRemoved: [255, 100, 127],
    newlyOccluded: [198, 134, 255],
    newlyExposed: [90, 191, 255]
  };
  function gapMask(labels, width, height, maxSpan) {
    const regions = new Uint8Array(labels.length);
    const queue = new Uint32Array(labels.length);
    let length = 0;
    const visit = (index) => {
      if (!labels[index] && !regions[index]) {
        regions[index] = 1;
        queue[length++] = index;
      }
    };
    for (let x = 0; x < width; x++) {
      visit(x);
      visit(labels.length - width + x);
    }
    for (let y = 1; y < height - 1; y++) {
      visit(y * width);
      visit((y + 1) * width - 1);
    }
    for (let head = 0; head < length; head++) {
      const index = queue[head];
      const x = index % width;
      if (x > 0) visit(index - 1);
      if (x + 1 < width) visit(index + 1);
      if (index >= width) visit(index - width);
      if (index + width < labels.length) visit(index + width);
    }
    for (let index = 0; index < labels.length; index++) {
      if (!labels[index] && !regions[index]) regions[index] = 2;
    }
    const scan = (x, y, dx, dy) => {
      let owner = 0;
      let previous = 0;
      const step = dy * width + dx;
      for (; x >= 0 && x < width && y < height; x += dx, y += dy) {
        const index = y * width + x;
        if (!labels[index]) continue;
        if (owner && labels[index] !== owner && Math.abs(index - previous) <= (maxSpan + 1) * step) {
          for (let gap = previous + step; gap < index; gap += step) {
            if (regions[gap] === 1) regions[gap] = 3;
          }
        }
        previous = index;
        owner = labels[index];
      }
    };
    for (let x = 0; x < width; x++) {
      scan(x, 0, 0, 1);
      scan(x, 0, 1, 1);
      scan(x, 0, -1, 1);
    }
    for (let y = 0; y < height; y++) scan(0, y, 1, 0);
    for (let y = 1; y < height; y++) {
      scan(0, y, 1, 1);
      scan(width - 1, y, -1, 1);
    }
    return regions;
  }
  function thinContour(labels, width, height) {
    const core = new Uint8Array(labels.length);
    const thin = new Uint8Array(labels.length);
    const offsets = [-width - 1, -width, -width + 1, -1, 0, 1, width - 1, width, width + 1];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const index = y * width + x;
        if (labels[index] && offsets.every((offset) => labels[index + offset])) core[index] = 1;
      }
    }
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        const index = y * width + x;
        if (labels[index] && offsets.every((offset) => !core[index + offset])) thin[index] = 1;
      }
    }
    return thin;
  }
  function frameLabels(frame) {
    const labels = new Uint32Array(frame.width * frame.height);
    for (let y = 0; y < frame.height; y++) {
      for (let x = 0; x < frame.width; x++) labels[y * frame.width + x] = objectNumber(frame.mask, pixelOffset(frame, x, y));
    }
    return labels;
  }
  function compareSilhouette(before, after, maxGapPixels) {
    const { width, height } = after;
    const previous = frameLabels(before);
    const current = frameLabels(after);
    const gapsBefore = gapMask(previous, width, height, maxGapPixels);
    const gapsAfter = gapMask(current, width, height, maxGapPixels);
    const thinBefore = thinContour(previous, width, height);
    const thinAfter = thinContour(current, width, height);
    const region = () => ({ pixels: 0, bounds: null });
    const gapAreas = { before: region(), after: region(), remaining: region(), filled: region(), new: region(), newlyUncovered: region() };
    const gapKinds = { before: { enclosed: 0, openSeam: 0 }, after: { enclosed: 0, openSeam: 0 } };
    const gone = /* @__PURE__ */ new Map();
    const emerged = /* @__PURE__ */ new Map();
    const addContour = (map, id, x, y) => {
      if (!map.has(id)) map.set(id, { cubeId: id, ...region() });
      summarizePixel(map.get(id), x, y);
    };
    for (let index = 0; index < current.length; index++) {
      const x = index % width;
      const y = Math.floor(index / width);
      const wasGap = gapsBefore[index] >= 2;
      const isGap = gapsAfter[index] >= 2;
      if (wasGap) {
        summarizePixel(gapAreas.before, x, y);
        gapKinds.before[gapsBefore[index] === 2 ? "enclosed" : "openSeam"]++;
      }
      if (isGap) {
        summarizePixel(gapAreas.after, x, y);
        gapKinds.after[gapsAfter[index] === 2 ? "enclosed" : "openSeam"]++;
      }
      if (wasGap && isGap) summarizePixel(gapAreas.remaining, x, y);
      if (wasGap && current[index]) summarizePixel(gapAreas.filled, x, y);
      if (isGap && !wasGap) summarizePixel(gapAreas.new, x, y);
      if (isGap && previous[index]) summarizePixel(gapAreas.newlyUncovered, x, y);
      if (thinBefore[index] && !current[index]) addContour(gone, before.ids[previous[index]], x, y);
      if (thinAfter[index] && !previous[index]) addContour(emerged, after.ids[current[index]], x, y);
    }
    return { gaps: { ...gapAreas, kinds: gapKinds }, thinContourRemoved: [...gone.values()], thinContourAdded: [...emerged.values()] };
  }
  function diffFrame(before, after, width, height, changed, affected, tolerance) {
    const ctx = canvas2d(width, height);
    const overlay = ctx.createImageData(width, height);
    const summaries = Object.fromEntries(Object.keys(DIFFERENCE_COLORS).map((key) => [key, { pixels: 0, bounds: null }]));
    function mark(key, x, y, index, display = true) {
      summarizePixel(summaries[key], x, y);
      if (display) {
        const [r, g, b] = DIFFERENCE_COLORS[key];
        overlay.data[index] = r;
        overlay.data[index + 1] = g;
        overlay.data[index + 2] = b;
        overlay.data[index + 3] = 235;
      }
    }
    const exposedByCube = /* @__PURE__ */ new Map();
    const changedFacesByCube = /* @__PURE__ */ new Map();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = 4 * (x + y * width);
        const oldId = pixelObject(before, x, y);
        const newId = pixelObject(after, x, y);
        const alphaBefore = before.rgba[index + 3];
        const alphaAfter = after.rgba[index + 3];
        let delta = Math.abs(alphaBefore - alphaAfter);
        for (let channel = 0; channel < 3; channel++) {
          delta = Math.max(delta, Math.abs(before.rgba[index + channel] * alphaBefore - after.rgba[index + channel] * alphaAfter) / 255);
        }
        if (delta > tolerance) mark("image", x, y, index);
        if (oldId !== newId) {
          if (newId) {
            if (!exposedByCube.has(newId)) exposedByCube.set(newId, { cubeId: newId, pixels: 0, bounds: null });
            summarizePixel(exposedByCube.get(newId), x, y);
          }
          if (!oldId) mark("silhouetteAdded", x, y, index);
          else if (!newId) mark("silhouetteRemoved", x, y, index);
          else {
            const occluded = changed.has(newId) || !changed.has(oldId);
            const exposed = changed.has(oldId) || !changed.has(newId);
            if (occluded) mark("newlyOccluded", x, y, index);
            if (exposed) mark("newlyExposed", x, y, index, !occluded || (x + y) % 2 === 0);
          }
        }
        const faceChanged = oldId && newId === oldId && pixelFace(before, x, y) !== pixelFace(after, x, y);
        if (faceChanged) {
          if (!changedFacesByCube.has(newId)) changedFacesByCube.set(newId, { cubeId: newId, pixels: 0, bounds: null });
          summarizePixel(changedFacesByCube.get(newId), x, y);
        }
        if (oldId !== newId || faceChanged || delta > tolerance) {
          if (oldId) affected.add(oldId);
          if (newId) affected.add(newId);
        }
      }
    }
    ctx.putImageData(overlay, 0, 0);
    return { context: ctx, summaries, exposedByCube: [...exposedByCube.values()], changedFacesByCube: [...changedFacesByCube.values()] };
  }
  function buildMontage(frames, settings) {
    if (frames.length === 1 || settings.layout === "separate" || settings.layout === "single") {
      const first = frames[0];
      return { image: first.image, width: first.width, height: first.height };
    }
    const columns = Math.min(settings.columns || 3, frames.length);
    const rows = Math.ceil(frames.length / columns);
    const labelHeight = Math.max(20, Math.min(32, Math.floor(settings.height / 16)));
    const width = columns * settings.width;
    const height = rows * (settings.height + labelHeight);
    if (width > 8192 || height > 8192 || width * height > MAX_PIXELS) {
      fail2("\u62FC\u56FE\u5C3A\u5BF8\u8FC7\u5927\uFF0C\u8BF7\u51CF\u5C11\u5217\u6570\u3001\u89C6\u89D2\u6216\u5355\u683C\u5927\u5C0F\uFF0C\u6216\u4F7F\u7528 separate\u3002");
    }
    const context2 = canvas2d(width, height);
    context2.font = `${Math.floor(labelHeight * 0.52)}px sans-serif`;
    context2.textBaseline = "middle";
    for (const [index, frame] of frames.entries()) {
      const x = index % columns * settings.width;
      const y = Math.floor(index / columns) * (settings.height + labelHeight);
      context2.drawImage(frame.context.canvas, x, y + labelHeight);
      context2.fillStyle = "rgba(26, 29, 36, 0.95)";
      context2.fillRect(x, y, settings.width, labelHeight);
      context2.fillStyle = "#ecf0f5";
      context2.fillText(`${VIEW_LABELS[frame.view]}${PHASE_LABELS[frame.phase] ? ` \xB7 ${PHASE_LABELS[frame.phase]}` : ""}`, x + 8, y + labelHeight / 2);
    }
    return { image: png(context2.canvas), width, height, montageCells: frames.map(({ view, phase }, index) => ({
      view,
      phase,
      x: index % columns * settings.width,
      y: Math.floor(index / columns) * (settings.height + labelHeight) + labelHeight,
      width: settings.width,
      height: settings.height
    })) };
  }
  function storeBaseline(data) {
    if (BASELINES.size >= MAX_BASELINES) BASELINES.delete(BASELINES.keys().next().value);
    const id = `preview-before-${THREE.MathUtils.generateUUID()}`;
    BASELINES.set(id, data);
    return id;
  }
  function storePreview(frames, metadata) {
    const captured = frames.filter((frame) => frame.mask).map(({ view, phase, width, height, camera, mask, ids, geometry: geometry2, revision }) => ({ view, phase, width, height, camera, mask, ids, geometry: geometry2, revision }));
    const pixels = captured.reduce((sum, frame) => sum + frame.width * frame.height, 0);
    let retained = [...PREVIEWS.values()].reduce((sum, preview2) => sum + preview2.pixels, 0);
    while (PREVIEWS.size >= MAX_CACHED_PREVIEWS || retained + pixels > MAX_CACHED_PIXELS) {
      const oldest = PREVIEWS.keys().next().value;
      retained -= PREVIEWS.get(oldest).pixels;
      PREVIEWS.delete(oldest);
    }
    const id = `preview-${THREE.MathUtils.generateUUID()}`;
    PREVIEWS.set(id, { ...metadata, project: Project, pixels, frames: captured });
    return id;
  }
  function readPreview(id) {
    const preview2 = PREVIEWS.get(id);
    if (!preview2 || typeof Project === "undefined" || preview2.project !== Project) {
      fail2("\u627E\u4E0D\u5230\u5F53\u524D\u5DE5\u7A0B\u7684\u50CF\u7D20\u5FEB\u7167\u3002\u8BF7\u7528\u63D2\u4EF6\u91CD\u65B0\u53D6\u666F\u5E76\u4F7F\u7528\u65B0\u8FD4\u56DE\u7684 previewId\u3002", "PREVIEW_NOT_FOUND");
    }
    return preview2;
  }
  function nearbyPixels(frame, [x, y], radius) {
    const nearby = /* @__PURE__ */ new Map();
    for (let row = Math.max(0, y - radius); row <= Math.min(frame.height - 1, y + radius); row++) {
      for (let column = Math.max(0, x - radius); column <= Math.min(frame.width - 1, x + radius); column++) {
        const distanceSquared = (x - column) ** 2 + (y - row) ** 2;
        if (distanceSquared > radius ** 2) continue;
        const id = pixelObject(frame, column, row);
        if (!id) continue;
        if (!nearby.has(id)) nearby.set(id, { cubeId: id, pixels: 0, pixel: [column, row], distanceSquared });
        const hit = nearby.get(id);
        hit.pixels++;
        if (distanceSquared < hit.distanceSquared) Object.assign(hit, { pixel: [column, row], distanceSquared });
      }
    }
    return [...nearby.values()].sort((a, b) => a.distanceSquared - b.distanceSquared || b.pixels - a.pixels);
  }
  function pickGeometry({ previewId, view, pixel, phase, radius = 0 }) {
    const preview2 = readPreview(previewId);
    view = viewName(view);
    phase ??= preview2.frames.some((frame2) => frame2.phase === "after") ? "after" : "current";
    const frame = preview2.frames.find((item) => item.view === view && item.phase === phase);
    if (!frame) fail2(`\u50CF\u7D20\u5FEB\u7167\u4E2D\u6CA1\u6709 ${view} \u7684 ${phase} \u56FE\u50CF\u3002`, "PREVIEW_FRAME_NOT_FOUND");
    const [x, y] = pixel;
    if (x < 0 || x >= frame.width || y < 0 || y >= frame.height) fail2("\u50CF\u7D20\u8D85\u51FA\u6307\u5B9A\u89C6\u89D2\u5355\u56FE\u7684\u8303\u56F4\u3002", "PREVIEW_PIXEL_OUT_OF_BOUNDS");
    const [hit, ...neighbors] = nearbyPixels(frame, pixel, radius);
    const result = {
      previewId,
      view,
      phase,
      pixel,
      capturedRevision: frame.revision ?? preview2.revision,
      currentRevision: projectState().revision,
      method: "object_id_pixel",
      status: hit ? "hit" : "background"
    };
    if (!hit) return { ...result, nearbyCubes: [] };
    const [hitX, hitY] = hit.pixel;
    const shape = frame.geometry.get(hit.cubeId);
    const faceIndex = pixelFace(frame, hitX, hitY);
    const face = BOX_FACES[faceIndex]?.[0] ?? null;
    let worldPosition = null;
    let nearestVertex = null;
    let nearestEdge = null;
    if (face && shape.faceSlots.length) {
      const offset = 4 * faceIndex;
      const [a, b, c, d] = shape.faceSlots.slice(offset, offset + 4);
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2((hitX + 0.5) / frame.width * 2 - 1, 1 - (hitY + 0.5) / frame.height * 2), frame.camera);
      const ray = raycaster.ray;
      const point = ray.intersectTriangle(a, c, b, false, new THREE.Vector3()) || ray.intersectTriangle(c, d, b, false, new THREE.Vector3());
      if (point) {
        worldPosition = point.toArray();
        const vertexId = shape.vertices.reduce((best, vertex, index) => vertex.distanceToSquared(point) < shape.vertices[best].distanceToSquared(point) ? index : best, 0);
        nearestVertex = `v${vertexId}`;
        let edgeDistance = Infinity;
        for (const edge of shape.edges) {
          const [start, end] = edge.vertices.map((index) => shape.vertices[index]);
          const { distance } = closestSegments(point, point, start, end);
          if (distance < edgeDistance) {
            nearestEdge = edge.id;
            edgeDistance = distance;
          }
        }
      }
    }
    return {
      ...result,
      cubeId: hit.cubeId,
      cubeName: shape.cubeName,
      boneName: shape.boneName,
      boneId: shape.boneId,
      role: shape.role,
      hitPixel: hit.pixel,
      exactPixel: hit.distanceSquared === 0,
      face,
      worldPosition,
      nearestVertex,
      nearestEdge,
      nearbyCubes: neighbors.map(({ cubeId, pixels, pixel: pixel2, distanceSquared }) => ({
        cubeId,
        cubeName: frame.geometry.get(cubeId)?.cubeName,
        pixels,
        pixel: pixel2,
        distancePixels: Math.sqrt(distanceSquared)
      }))
    };
  }
  function projectPixel(frame, position) {
    const point = vector(position).project(frame.camera);
    const x = Math.floor((point.x + 1) * frame.width / 2);
    const y = Math.floor((1 - point.y) * frame.height / 2);
    return Math.abs(point.z) <= 1 && x >= 0 && x < frame.width && y >= 0 && y < frame.height ? [x, y] : null;
  }
  function attributeIssuesToPreview(issues, previewId) {
    const preview2 = readPreview(previewId);
    return issues.map((issue) => {
      const primary = issue.attribution.primaryCubeIds;
      const witness = issue.evidence.crossingPosition ? vector(issue.evidence.crossingPosition).lerp(vector(issue.worldPosition), 0.84).toArray() : issue.worldPosition;
      const phase = preview2.frames.some((frame) => frame.phase === "current") ? "current" : "after";
      const views2 = preview2.frames.filter((frame) => frame.phase === phase).map((frame) => {
        const pixel = projectPixel(frame, witness);
        if (!pixel) return { view: frame.view, status: "out_of_frame" };
        const owner = pixelObject(frame, ...pixel) ?? null;
        const nearby = nearbyPixels(frame, pixel, 4);
        const supporting = nearby.filter((hit) => primary.includes(hit.cubeId));
        let status = supporting.length ? "source_pixels_near_witness" : "source_pixels_not_observed";
        if (issue.type === "gap" || issue.type === "possibly_detached") {
          const endpoints3 = [issue.evidence.point ?? issue.evidence.pointA, issue.evidence.pointB];
          const bounded = endpoints3.every((point, index) => {
            const probe = point && projectPixel(frame, point);
            return probe && nearbyPixels(frame, probe, 4).some((hit) => hit.cubeId === issue.cubeIds[index]);
          });
          status = owner ? "witness_pixel_occupied" : bounded ? "background_between_source_pixels" : "background_at_witness";
        }
        return {
          view: frame.view,
          pixel,
          ownerCubeId: owner,
          ownerFace: BOX_FACES[pixelFace(frame, ...pixel)]?.[0] ?? null,
          status,
          nearbyCubes: nearby.map(({ cubeId, pixels, pixel: hit }) => ({ cubeId, pixels, pixel: hit, face: BOX_FACES[pixelFace(frame, ...hit)]?.[0] ?? null }))
        };
      });
      return { ...issue, pixelEvidence: { method: "object_id_pixels_near_projected_witness", previewId, phase, views: views2 } };
    });
  }
  function renderComponent(cubes, options = {}, extra = {}) {
    if (typeof Project === "undefined" || !Project) fail2("\u8BF7\u5148\u5728 Blockbench \u4E2D\u6253\u5F00\u4E00\u4E2A\u6A21\u578B\u3002", "NO_ACTIVE_PROJECT");
    const baseline = options.beforeId && BASELINES.get(options.beforeId);
    if (options.beforeId && (!baseline || baseline.project !== Project)) {
      fail2("\u627E\u4E0D\u5230\u5F53\u524D\u5DE5\u7A0B\u7684\u5BF9\u6BD4\u57FA\u51C6\uFF0C\u8BF7\u91CD\u65B0\u8C03\u7528 preview_component \u5E76\u5F00\u542F captureBefore\u3002", "PREVIEW_BASELINE_NOT_FOUND");
    }
    if (baseline && options.captureBefore) fail2("\u5BF9\u6BD4\u5DF2\u6709\u57FA\u51C6\u65F6\u4E0D\u80FD\u540C\u65F6\u4FDD\u5B58\u65B0\u7684\u4FEE\u6539\u524D\u57FA\u51C6\u3002");
    if (options.compare && options.captureBefore) fail2("\u8BF7\u5148\u4FDD\u5B58\u57FA\u51C6\uFF0C\u518D\u8BF7\u6C42\u524D\u540E\u5BF9\u6BD4\u3002");
    const settings = frameSettings({ ...baseline?.options, ...options }, baseline);
    const compare2 = Boolean(baseline || settings.compare);
    const differences = compare2 && settings.differences === true;
    const needsColor = differences || Boolean(settings.captureBefore);
    const wireframe = settings.mode === "wireframe" || settings.wireframe === true;
    const pixelsPerPhase = settings.views.length * settings.width * settings.height;
    const capturePick = Boolean(settings.objectIds) && !wireframe && pixelsPerPhase <= MAX_COMPARE_PIXELS;
    const needsMask = needsColor || capturePick || Boolean(settings.occlusionTargets?.length);
    if ((needsMask || settings.objectIds === true) && pixelsPerPhase > MAX_COMPARE_PIXELS) {
      fail2("\u50CF\u7D20\u8BC1\u636E\u7684\u56FE\u5E45\u8FC7\u5927\uFF0C\u8BF7\u51CF\u5C11\u89C6\u89D2\u6216\u5355\u56FE\u5C3A\u5BF8\u3002");
    }
    if (wireframe && (settings.objectIds === true || settings.occlusionTargets?.length)) {
      fail2("\u7EBF\u6846\u56FE\u53EA\u663E\u793A\u6807\u6CE8\uFF0C\u8BF7\u7528\u5B9E\u4F53\u56FE\u751F\u6210 Object ID \u50CF\u7D20\u8BC1\u636E\u3002");
    }
    const { focus, phases } = makeEntries(cubes, settings, extra, Boolean(baseline));
    const focusPoints = extra.focusPoints || focus.flatMap((entry) => entry.geometry.renderVertices || entry.geometry.vertices);
    const focusBox = extra.focusPoints ? new THREE.Box3().setFromPoints(focusPoints) : focusBounds(focus);
    const framing = fitCameras(focusPoints, focusBox.getCenter(new THREE.Vector3()), settings);
    if (extra.framingOnly === true) return { framing };
    if (settings.occlusionTargets?.length) {
      const entries2 = new Map(Object.values(phases).flat().map((entry) => [entry.id, entry]));
      for (const [id, cube] of baseline?.cubeMetadata || []) {
        if (!entries2.has(id)) entries2.set(id, { id, name: cube.cubeName });
      }
      const selectable = [...entries2.values()];
      settings.occlusionTargets = [...new Set(settings.occlusionTargets.map((id) => resolveMarkerEntry(selectable, id).id))];
      if (pixelsPerPhase * settings.occlusionTargets.length * Object.values(phases).length > MAX_PIXELS) {
        fail2("\u906E\u6321\u5206\u6790\u7684\u72EC\u7ACB\u6E32\u67D3\u50CF\u7D20\u8FC7\u591A\uFF0C\u8BF7\u51CF\u5C11\u906E\u6321\u76EE\u6807\u3001\u89C6\u89D2\u6216\u5355\u56FE\u5C3A\u5BF8\u3002");
      }
    }
    const resources = createResources();
    const state = needsMask ? projectState() : null;
    const stageReports = baseline ? { before: baseline.report } : {};
    let completed = false;
    try {
      const engine = getRenderer();
      engine.setSize(settings.width, settings.height, false);
      const target = needsMask ? resources.owns(new THREE.WebGLRenderTarget(settings.width, settings.height, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        depthBuffer: true
      })) : null;
      if (target) target.texture.generateMipmaps = false;
      const stages = Object.fromEntries(Object.entries(phases).map(([phase, entries2]) => {
        const stage2 = makeScene(entries2, settings, resources);
        const diagnostics = collectMeasurements(entries2, settings, extra.relationships);
        stageReports[phase] = { contacts: diagnostics.contacts, measurements: diagnostics.measurements, targets: entries2.filter((entry) => entry.role === "target" || entry.role === "candidate").map(({ id, name: name2 }) => ({ id, name: name2 })) };
        if (compare2 || settings.captureBefore) stage2.signatures = signatures(entries2, stage2.models, resources);
        if (needsMask) {
          stage2.pass = buildIdPass(stage2, resources);
          if (capturePick || settings.captureBefore) stage2.geometry = pickGeometrySnapshot(stage2);
        }
        return [phase, { ...stage2, diagnostics }];
      }));
      const depthPoints = [...new Set(Object.values(phases).flat())].flatMap((entry) => entry.geometry.vertices);
      const beforeSignatures = baseline?.signatures || stages.before?.signatures;
      const afterSignatures = stages.after?.signatures;
      const changed = /* @__PURE__ */ new Set();
      const changes2 = [];
      if (beforeSignatures && afterSignatures) {
        for (const cubeId of /* @__PURE__ */ new Set([...beforeSignatures.keys(), ...afterSignatures.keys()])) {
          const before = beforeSignatures.get(cubeId);
          const after = afterSignatures.get(cubeId);
          const geometryChanged = before?.geometry !== after?.geometry;
          const appearanceChanged = before?.appearance !== after?.appearance;
          if (!geometryChanged && !appearanceChanged) continue;
          changed.add(cubeId);
          changes2.push({ cubeId, type: !before ? "added" : !after ? "removed" : "modified", geometryChanged, appearanceChanged });
        }
      }
      const affected = new Set(changed);
      const observed = /* @__PURE__ */ new Set();
      const covered = { before: /* @__PURE__ */ new Set(), after: /* @__PURE__ */ new Set() };
      const frames = [];
      const deltaRegions = [];
      const impactViews = [];
      const captures = /* @__PURE__ */ new Map();
      const capturedCameras = [];
      const { width, height } = settings;
      const transparent = settings.transparent === true || settings.background === "transparent";
      const background = transparent ? 0 : settings.background || "#25252b";
      for (const cameraFrame of framing.cameras) {
        const view = cameraFrame.view;
        const camera = makeCamera(cameraFrame, framing, depthPoints);
        capturedCameras.push({ ...cameraFrame, near: camera.near, far: camera.far });
        const frameSet = {};
        if (baseline) {
          const saved = baseline.frames.get(view);
          frameSet.before = { ...saved, phase: "before" };
          frames.push(frameSet.before);
        }
        for (const [phase, stage2] of Object.entries(stages)) {
          const context2 = canvas2d(width, height);
          const hidden = [];
          if (wireframe) {
            for (const mesh of stage2.models.values()) {
              hidden.push([mesh, mesh.visible]);
              mesh.visible = false;
            }
          }
          engine.setClearColor(background, transparent ? 0 : 1);
          engine.clear();
          engine.render(stage2.scene, camera);
          context2.drawImage(engine.domElement, 0, 0);
          for (const [mesh, wasVisible] of hidden) mesh.visible = wasVisible;
          const pixels = needsMask ? {
            ...needsColor && { rgba: context2.getImageData(0, 0, width, height).data },
            mask: idPixels(engine, stage2, target, camera),
            ids: stage2.pass.ids,
            geometry: stage2.geometry,
            camera,
            revision: state.revision
          } : {};
          drawAnnotations(context2, camera, stage2.entries, { ...settings, measurements: stage2.diagnostics.measurements }, cameraFrame, extra.markers);
          const rendered = { view, phase, width, height, image: png(context2.canvas), context: context2, ...pixels };
          if (needsMask) rendered.visibility = objectVisibility(rendered, stage2, engine, target, camera, settings);
          frames.push(rendered);
          frameSet[phase] = rendered;
          if (settings.captureBefore) captures.set(view, rendered);
        }
        if (differences) {
          const { before, after } = frameSet;
          const { context: context2, summaries, exposedByCube, changedFacesByCube } = diffFrame(
            before,
            after,
            width,
            height,
            changed,
            affected,
            settings.differenceTolerance ?? 12
          );
          frames.push({ view, phase: "difference", width, height, image: png(context2.canvas), context: context2 });
          deltaRegions.push({ view, ...summaries });
          const maxGapPixels = settings.gapProbePixels ?? 8;
          impactViews.push({ view, exposedByCube, changedFacesByCube, ...compareSilhouette(before, after, maxGapPixels) });
          for (const phase of ["before", "after"]) {
            for (const cube of frameSet[phase].visibility.cubes) {
              if (cube.visiblePixels) observed.add(cube.cubeId);
              if (!cube.visiblePixels && cube.projectedPixels > 0 && cube.occludedBy.reduce((sum, item) => sum + item.pixels, 0) === cube.projectedPixels) {
                covered[phase].add(cube.cubeId);
              }
            }
          }
        }
      }
      const montage = buildMontage(frames, settings);
      const fixedFraming = { ...framing, cameras: capturedCameras };
      const captureId = settings.captureBefore ? storeBaseline({
        project: Project,
        width,
        height,
        framing: fixedFraming,
        frames: captures,
        signatures: stages.current.signatures,
        report: stageReports.current,
        targets: new Set(stageReports.current.targets.map((target2) => target2.id)),
        cubeMetadata: stages.current.pass.metadata,
        groupIds: new Set((options.includeChildren === false ? [] : options.targets?.length ? options.targets.map(resolveNode).filter((node) => node instanceof Group) : Group.multi_selected || []).map((group) => group.uuid)),
        knownCubes: new Set(Cube.all.map((cube) => cube.uuid)),
        options: { ...options, occlusionTargets: settings.occlusionTargets, captureBefore: false }
      }) : void 0;
      const previewId = capturePick ? storePreview(frames, { revision: state.revision }) : void 0;
      const expected = settings.expectedChangedCubeIds ?? (!baseline ? (extra.replacements || []).map((item) => typeof item.cube === "string" ? item.cube : item.cube.uuid) : void 0);
      const originalTargets = new Set(stageReports.before?.targets.map(({ id }) => id));
      const impact = differences ? {
        method: "fixed_camera_object_id_and_rgba",
        gapProbePixels: settings.gapProbePixels ?? 8,
        thinContourKernelPixels: 3,
        views: impactViews,
        unobservedChangedCubeIds: changes2.filter(({ cubeId }) => !observed.has(cubeId)).map(({ cubeId }) => cubeId),
        fullyOccludedChangedCubeIds: changes2.filter(({ cubeId, type }) => !observed.has(cubeId) && (type === "added" || covered.before.has(cubeId)) && (type === "removed" || covered.after.has(cubeId))).map(({ cubeId }) => cubeId)
      } : void 0;
      completed = true;
      return {
        ...montage,
        images: frames.map(({ view, phase, width: width2, height: height2, image }) => ({ view, phase, width: width2, height: height2, image })),
        views: settings.views,
        framing: fixedFraming,
        pose: settings.pose || "viewport",
        stages: stageReports,
        ...extra.captureCells === true && { cells: frames.map(({ view, phase, context: context2 }) => ({ view, phase, canvas: context2.canvas })) },
        ...captureId && { beforeId: captureId },
        ...previewId && { previewId, pixelOrigin: "top_left_of_view", capturedRevision: state.revision },
        ...settings.objectIds && !capturePick && { previewIdUnavailable: wireframe ? "wireframe" : "pixel_budget" },
        ...needsMask && { objectVisibility: {
          method: "depth_tested_object_id",
          alphaThreshold: ID_ALPHA_THRESHOLD,
          units: "screen_pixels",
          scope: wireframe ? "underlying_surfaces" : "solid_preview_objects",
          frames: frames.filter((frame) => frame.visibility).map(({ view, phase, visibility }) => ({ view, phase, ...visibility }))
        } },
        ...compare2 && {
          affectedCubeIds: [...affected],
          changedCubes: changes2,
          ...expected && { unexpectedChangedOriginalCubeIds: changes2.filter(({ cubeId }) => originalTargets.has(cubeId) && !expected.includes(cubeId)).map(({ cubeId }) => cubeId) },
          ...differences && { differences: deltaRegions, impact }
        }
      };
    } finally {
      try {
        resources.release();
      } finally {
        if (!completed) disposeRenderer();
      }
    }
  }
  function toolResult(result, options) {
    const { image, images, ...data } = result;
    const separate = options.layout === "separate" || options.layout === "single";
    const sent = [];
    if (!separate) sent.push(images.length === 1 ? images[0] : { image, width: result.width, height: result.height, montage: true });
    if (separate || options.includeSingles === true && images.length > 1) sent.push(...images);
    const content = [{ type: "text", text: JSON.stringify({
      ...data,
      images: sent.map(({ image: image2, ...metadata }, index) => ({ index: index + 1, ...metadata })),
      ...result.differences && { differenceLegend: DIFFERENCE_COLORS, boundsFormat: "[xMin, yMin, xMax, yMax]\uFF0C\u539F\u70B9\u5728\u5DE6\u4E0A\u89D2" }
    }) }];
    for (const frame of sent) {
      content.push({ type: "image", mimeType: "image/png", data: frame.image.slice("data:image/png;base64,".length) });
    }
    return { content };
  }
  function comparisonTargets(baseline) {
    const newSelection = new Set(Cube.selected.filter((cube) => !baseline.knownCubes.has(cube.uuid)));
    return Cube.all.filter((cube) => {
      if (baseline.targets.has(cube.uuid) || newSelection.has(cube)) return true;
      for (let node = cube.parent; node && typeof node === "object"; node = node.parent) {
        if (baseline.groupIds.has(node.uuid)) return true;
      }
      return false;
    });
  }
  function executePreview(args, defaults2, extra = {}) {
    if (typeof Project === "undefined" || !Project) fail2("\u8BF7\u5148\u5728 Blockbench \u4E2D\u6253\u5F00\u4E00\u4E2A\u6A21\u578B\u3002", "NO_ACTIVE_PROJECT");
    const baseline = args.beforeId && BASELINES.get(args.beforeId);
    const options = { objectIds: "auto", ...baseline?.options, ...defaults2, ...args };
    const cubes = baseline?.project === Project && args.targets === void 0 ? comparisonTargets(baseline) : resolveCubes(args.targets, { includeChildren: args.includeChildren !== false });
    return toolResult(renderComponent(cubes, options, extra), options);
  }
  function previewIssue({ issueId, views: views2, width = 800, height = 800, radius, layout = "montage", includeSingles }) {
    const issue = resolveInspectionIssue(issueId);
    const { attribution, evidence, worldPosition, pose: pose4 } = issue;
    const point = vector(worldPosition);
    const related = [evidence.crossingPosition, evidence.pointA, evidence.point, evidence.pointB].filter(Boolean).map(vector);
    const extent2 = radius ?? Math.max(0.08, 1.35 * Math.max(
      evidence.distance ?? 0,
      ...related.map((position) => position.distanceTo(point)),
      ...evidence.dimensions || [],
      evidence.footprint ? Math.sqrt(evidence.area) * 0.5 : 0
    ));
    const focusPoints = corners.map((corner) => point.clone().addScaledVector(vector(corner), extent2));
    const neighbors = issue.cubeIds.filter((id) => !attribution.primaryCubeIds.includes(id));
    const closeupViews = views2 || (layout === "single" ? ["front"] : ["front", "right", "iso_front_left", "iso_bottom_left"]);
    const options = {
      views: closeupViews,
      width,
      height,
      pose: pose4,
      layout,
      includeSingles,
      padding: 0.08,
      showNeighbors: true,
      highlight: true,
      showPivot: true,
      showVertices: true,
      contextOpacity: 0.23,
      objectIds: true
    };
    const result = renderComponent(resolveCubes(attribution.primaryCubeIds), options, {
      focusPoints,
      neighborIds: neighbors,
      markers: [{ position: worldPosition, label: issue.type }]
    });
    const [located] = attributeIssuesToPreview([issue], result.previewId);
    return toolResult({
      ...result,
      issue: located,
      focusRadius: extent2,
      highlightedCubeIds: attribution.primaryCubeIds,
      translucentCubeIds: result.objectVisibility.frames[0].excludedCubeIds
    }, options);
  }
  function previewTools(z) {
    const xyz2 = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]);
    const view = z.enum([...Object.keys(DIRECTIONS), ...Object.keys(VIEW_ALIASES), "custom"]);
    const projection = z.enum(["orthographic", "perspective"]);
    const size = z.number().int().min(64).max(2048);
    const fov = z.number().min(5).max(120);
    const face = z.enum(BOX_FACES.map(([key]) => key));
    const vertex = z.string().regex(/^v[0-7]$/);
    const edge = z.string().regex(/^e(?:[0-9]|1[01])$/);
    const color = z.string().regex(/^#[0-9a-f]{6}$/i);
    const anchor = z.union([xyz2, z.object({ cube: z.string(), type: z.enum(["vertex", "edge", "face", "pivot"]), id: z.string().optional() })]);
    const toggle = Object.fromEntries(MARKERS.map((key) => [key, z.boolean().optional()]));
    const framing = z.object({ projection, aspect: z.number().positive(), width: size.optional(), height: size.optional(), cameras: z.array(z.object({
      view,
      target: xyz2,
      direction: xyz2,
      up: xyz2,
      span: z.number().positive(),
      distance: z.number().positive(),
      fov,
      near: z.number().finite().optional(),
      far: z.number().positive().optional()
    })).min(1).max(12) });
    const common = {
      targets: z.array(z.string()).optional(),
      includeChildren: z.boolean().optional(),
      views: z.array(view).min(1).max(12).optional(),
      view: view.optional(),
      cellSize: z.union([size, z.object({ width: size, height: size })]).optional(),
      width: size.optional(),
      height: size.optional(),
      columns: z.number().int().min(1).max(12).optional(),
      padding: z.number().min(0).max(2).optional(),
      projection: projection.optional(),
      fov: fov.optional(),
      uniformScale: z.boolean().optional(),
      framing: framing.optional(),
      customView: z.object({
        direction: xyz2.optional(),
        position: xyz2.optional(),
        target: xyz2.optional(),
        up: xyz2.optional(),
        span: z.number().positive().optional(),
        fov: fov.optional()
      }).optional(),
      contextMode: z.enum(["normal", "all", "isolate", "none", "ghost"]).optional(),
      contextOpacity: z.number().min(0).max(1).optional(),
      mode: z.enum(["normal", "isolate", "ghost", "highlight", "wireframe", "vertices"]).optional(),
      highlight: z.boolean().optional(),
      wireframe: z.boolean().optional(),
      ...toggle,
      annotations: z.array(z.object({
        cube: z.string(),
        ...toggle,
        vertices: z.array(vertex).optional(),
        edges: z.array(edge).optional(),
        faces: z.array(face).optional()
      })).optional(),
      showWorldAxes: z.boolean().optional(),
      worldOrigin: xyz2.optional(),
      showNeighbors: z.boolean().optional(),
      neighbors: z.array(z.string()).optional(),
      measurements: z.array(z.object({ from: anchor, to: anchor, label: z.string().optional(), color: color.optional() })).max(32).optional(),
      nearestContacts: z.union([z.boolean(), z.array(z.object({ a: z.string(), b: z.string(), type: z.enum(["vertex", "edge", "face"]).optional() })).max(16)]).optional(),
      background: z.union([color, z.literal("transparent")]).optional(),
      transparent: z.boolean().optional(),
      offscreen: z.literal(true).optional(),
      layout: z.enum(["montage", "separate", "single"]).optional(),
      includeSingles: z.boolean().optional(),
      pose: z.enum(["viewport", "edit"]).optional(),
      objectIds: z.boolean().optional(),
      occlusionTargets: z.array(z.string()).max(12).optional().describe("\u9884\u89C8\u4E2D\u7684\u65B9\u5757 UUID \u6216\u552F\u4E00\u540D\u79F0\u3002\u72EC\u7ACB\u6E32\u67D3\u4EE5\u6D4B\u91CF\u906E\u6321\u9762\u79EF\u3002contextMode: normal \u4F1A\u7EB3\u5165\u540C\u5DE5\u7A0B\u7684\u906E\u6321\u7269\u3002")
    };
    const stagedFace = z.object({
      uv: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
      texture: z.union([z.string(), z.boolean(), z.null()]).optional(),
      rotation: z.number().optional()
    });
    const partialSpec = z.object({
      from: xyz2.optional(),
      to: xyz2.optional(),
      origin: xyz2.optional(),
      rotation: xyz2.optional(),
      inflate: z.number().optional(),
      stretch: xyz2.optional(),
      rescale: z.boolean().optional(),
      name: z.string().optional(),
      uuid: z.string().optional(),
      color: z.union([z.number().int(), color]).optional(),
      box_uv: z.boolean().optional(),
      mirror_uv: z.boolean().optional(),
      uv_offset: z.tuple([z.number(), z.number()]).optional(),
      texture: z.union([z.string(), z.boolean(), z.null()]).optional(),
      faces: z.object(Object.fromEntries(BOX_FACES.map(([id]) => [id, stagedFace.optional()]))).optional()
    });
    const spec = partialSpec.extend({ from: xyz2, to: xyz2 });
    return [
      {
        name: "preview_component",
        description: "\u5728\u72EC\u7ACB\u79BB\u5C4F\u573A\u666F\u4E2D\u9884\u89C8\u65B9\u5757\u6216\u9AA8\u9ABC\u3002\u652F\u6301\u591A\u89C6\u89D2\u62FC\u56FE\u3001\u72EC\u7ACB PNG\u3001\u534A\u900F\u660E\u4E0A\u4E0B\u6587\u3001\u8BCA\u65AD\u53CA\u56FA\u5B9A\u673A\u4F4D\u3002\u8FD4\u56DE previewId \u548C\u5B9E\u4F53\u53EF\u89C1\u50CF\u7D20\u9762\u79EF\u3002captureBefore \u4FDD\u5B58\u4FEE\u6539\u524D\u57FA\u51C6\u3002",
        parameters: z.object({ ...common, captureBefore: z.boolean().optional() }),
        execute: (args) => executePreview(args, {})
      },
      {
        name: "visualize_geometry",
        description: "\u5728\u72EC\u7ACB\u56FE\u50CF\u4E2D\u6807\u6CE8\u9876\u70B9\u3001\u8FB9\u3001\u9762\u3001\u67A2\u8F74\u3001\u5C40\u90E8\u548C\u4E16\u754C\u5750\u6807\u8F74\u3001\u6CD5\u7EBF\u53CA\u6D4B\u8DDD\u3002annotations \u53EF\u6309\u65B9\u5757 UUID \u6307\u5B9A\u663E\u793A\u9879\uFF0CnearestContacts \u53EF\u663E\u793A\u6700\u8FD1\u63A5\u89E6\u70B9\u3002",
        parameters: z.object(common),
        execute: (args) => executePreview(args, {
          ...args.framing ? {} : { view: "iso_front_right" },
          showPivot: true,
          showVertices: true,
          showEdges: true,
          showFaces: true,
          showLocalAxes: true,
          showWorldAxes: true,
          showNormals: true
        })
      },
      {
        name: "preview_compare",
        description: "\u7528\u76F8\u540C\u673A\u4F4D\u5BF9\u6BD4\u4FEE\u6539\u524D\u540E\u3002beforeId \u4F7F\u7528\u4FDD\u5B58\u7684\u57FA\u51C6\uFF0Ccandidates\u3001replacements \u53EF\u6A21\u62DF\u4FEE\u6539\u3002\u8FD4\u56DE\u9762\u79EF\u3001\u5F00\u7F1D\u3001\u7EC6\u8F6E\u5ED3\u3001\u9732\u51FA\u5F52\u5C5E\u548C\u65B9\u5757\u53D8\u52A8\u3002",
        parameters: z.object({
          ...common,
          beforeId: z.string().optional(),
          differences: z.boolean().optional(),
          differenceTolerance: z.number().int().min(0).max(255).optional(),
          gapProbePixels: z.number().int().min(1).max(32).optional(),
          expectedChangedCubeIds: z.array(z.string()).max(500).optional(),
          candidates: z.array(z.object({ spec, parent: z.string().optional() })).optional(),
          replacements: z.array(z.object({ cube: z.string(), spec: partialSpec, parent: z.string().optional() })).optional()
        }),
        execute: ({ candidates, replacements, ...args }) => {
          if (!args.beforeId && !candidates?.length && !replacements?.length) fail2("\u8BF7\u63D0\u4F9B beforeId\u3001candidates \u6216 replacements \u7528\u4E8E\u6BD4\u8F83\u3002");
          return executePreview(args, { compare: true, differences: true }, { candidates, replacements });
        }
      },
      {
        name: "pick_geometry_from_preview",
        description: "\u4F7F\u7528\u63D2\u4EF6\u79BB\u5C4F\u9884\u89C8\u7684 previewId \u548C\u89C6\u89D2\u5355\u56FE\u5DE6\u4E0A\u89D2\u50CF\u7D20\u5750\u6807\uFF0C\u67E5\u8BE2\u5B9E\u9645\u6E32\u67D3\u7684\u65B9\u5757\u3001\u9762\u3001\u4E16\u754C\u5750\u6807\u3001\u6700\u8FD1\u9876\u70B9\u548C\u8FB9\u3002radius \u53EF\u67E5\u9644\u8FD1\u50CF\u7D20\uFF0C\u5916\u90E8\u622A\u56FE\u9700\u8981\u91CD\u65B0\u53D6\u666F\u3002",
        parameters: z.object({
          previewId: z.string().min(1),
          view,
          phase: z.enum(["current", "before", "after"]).optional(),
          pixel: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
          radius: z.number().int().min(0).max(64).optional()
        }),
        execute: pickGeometry
      },
      {
        name: "preview_issue",
        description: "\u4F7F\u7528\u8D28\u91CF\u68C0\u67E5\u8FD4\u56DE\u7684 issueId\uFF0C\u5728\u5F02\u5E38\u4F4D\u7F6E\u751F\u6210\u591A\u89C6\u89D2\u9AD8\u6E05\u7279\u5199\uFF0C\u6807\u8BB0\u6E90\u65B9\u5757\u3001\u67A2\u8F74\u4E0E\u9876\u70B9\uFF0C\u534A\u900F\u660E\u663E\u793A\u76F8\u90BB\u65B9\u5757\u3002",
        parameters: z.object({
          issueId: z.string().min(1),
          views: z.array(view.exclude(["custom"])).min(1).max(8).optional(),
          width: size.optional(),
          height: size.optional(),
          radius: z.number().positive().finite().optional(),
          layout: z.enum(["montage", "separate", "single"]).optional(),
          includeSingles: z.boolean().optional()
        }),
        execute: previewIssue
      }
    ];
  }

  // src/knowledge.js
  var SCHEMA_VERSION = 1;
  var STATUSES = ["author_verified", "experimental", "inferred", "rejected"];
  var DEFAULT_STATUSES = STATUSES.filter((status) => status !== "rejected");
  function directory() {
    const { root: root2, path } = ensureRecordingStorage();
    return path.join(root2, "knowledge");
  }
  function entryFile(id) {
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id ?? "")) throw new Error("\u77E5\u8BC6\u6761\u76EE ID \u65E0\u6548\u3002");
    return ensureRecordingStorage().path.join(directory(), `${id}.json`);
  }
  function lookup(id) {
    const { fs } = ensureRecordingStorage();
    const file = entryFile(id);
    if (!fs.existsSync(file)) throw new Error(`\u627E\u4E0D\u5230\u77E5\u8BC6\u6761\u76EE ${id}\u3002`);
    const entry = JSON.parse(fs.readFileSync(file, "utf8"));
    if (entry.schemaVersion !== SCHEMA_VERSION || entry.id !== id || !STATUSES.includes(entry.status)) {
      throw new Error(`\u77E5\u8BC6\u6761\u76EE ${id} \u7684\u6570\u636E\u7248\u672C\u6216\u683C\u5F0F\u65E0\u6548\u3002`);
    }
    return entry;
  }
  function save(entry) {
    ensureRecordingStorage().fs.mkdirSync(directory(), { recursive: true });
    writeLocalFile(entryFile(entry.id), JSON.stringify(entry, null, 2));
    return entry;
  }
  function entries() {
    const fs = ensureRecordingStorage().fs;
    if (!fs.existsSync(directory())) return [];
    return fs.readdirSync(directory(), { withFileTypes: true }).filter((item) => item.isFile() && /^[a-z0-9][a-z0-9_-]{0,79}\.json$/i.test(item.name)).map((item) => lookup(item.name.slice(0, -5)));
  }
  function imagesFrom(recordingId, row, phase) {
    if (!row || !recordingId) return [];
    return Object.values(row.screenshots?.[phase] || {}).map((file) => ({ recordingId, file }));
  }
  function references(record) {
    const { id } = record.manifest;
    const first = record.steps.find((row) => Object.keys(row.screenshots?.before || {}).length);
    const last = record.steps.findLast((row) => Object.keys(row.screenshots?.after || {}).length);
    const mark = record.annotations.findLast((row) => Object.keys(row.screenshots?.current || {}).length);
    return { before: imagesFrom(id, first, "before"), after: last ? imagesFrom(id, last, "after") : imagesFrom(id, mark, "current") };
  }
  function recordingSummary(entry) {
    if (!entry.recordingId) return void 0;
    const record = readRecording(entry.recordingId);
    return {
      id: entry.recordingId,
      stepCount: record.manifest.stepCount,
      title: record.manifest.title,
      initial: record.manifest.initial.counts,
      images: references(record),
      recordingTerms: [
        record.manifest.title,
        record.manifest.scenario,
        ...record.steps.map((row) => `${row.operation} ${row.undoLabel || ""}`),
        ...record.annotations.map((row) => row.text)
      ].join(" ")
    };
  }
  function validateEntry(entry) {
    if (!entry.title.trim()) throw new Error("\u8BF7\u8F93\u5165\u6280\u5DE7\u540D\u79F0\u3002");
    if (!/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/.test(entry.category)) throw new Error("\u5206\u7C7B\u5E94\u4F7F\u7528\u5C0F\u5199\u82F1\u6587\u8DEF\u5F84\uFF0C\u4F8B\u5982 clothing/skirt\u3002");
    for (const ref of [...entry.beforeImages || [], ...entry.afterImages || []]) recordingImage(ref.recordingId, ref.file);
    return { ...entry, recording: recordingSummary(entry) };
  }
  function add({ status = "experimental", ...fields2 }) {
    if (!["experimental", "inferred"].includes(status)) throw new Error("\u65B0\u589E\u6761\u76EE\u9700\u4ECE\u8BD5\u9A8C\u6216\u63A8\u65AD\u72B6\u6001\u5F00\u59CB\u3002");
    const now = (/* @__PURE__ */ new Date()).toISOString();
    return save(validateEntry({
      ...fields2,
      id: globalThis.crypto.randomUUID(),
      schemaVersion: SCHEMA_VERSION,
      revision: 1,
      status,
      createdAt: now,
      updatedAt: now,
      reviews: []
    }));
  }
  function checkRevision(entry, expectedRevision) {
    if (expectedRevision !== void 0 && expectedRevision !== entry.revision) {
      throw new Error(`\u77E5\u8BC6\u6761\u76EE\u5DF2\u66F4\u65B0\uFF0C\u5F53\u524D\u4FEE\u8BA2\u4E3A ${entry.revision}\u3002`);
    }
  }
  function update({ id, expectedRevision, ...fields2 }) {
    const entry = lookup(id);
    checkRevision(entry, expectedRevision);
    const patch = Object.fromEntries(Object.entries(fields2).filter(([, value]) => value !== void 0));
    if (!Object.keys(patch).some((key) => JSON.stringify(patch[key]) !== JSON.stringify(entry[key]))) return entry;
    const status = entry.status === "author_verified" ? "experimental" : entry.status;
    return save(validateEntry({ ...entry, ...patch, status, revision: entry.revision + 1, updatedAt: (/* @__PURE__ */ new Date()).toISOString() }));
  }
  function review({ id, status, reviewer, reason, authorConfirmed = false, expectedRevision }) {
    const entry = lookup(id);
    checkRevision(entry, expectedRevision);
    if (!reviewer.trim() || !reason.trim()) throw new Error("\u8BF7\u63D0\u4F9B\u5BA1\u6838\u4EBA\u548C\u539F\u59CB\u5BA1\u6838\u8BF4\u660E\u3002");
    if ((status === "author_verified" || status === "rejected") && !authorConfirmed) {
      throw new Error("\u8BF7\u5728\u4F5C\u8005\u660E\u786E\u8BA4\u53EF\u6216\u5426\u5B9A\u4E4B\u540E\uFF0C\u63D0\u4EA4\u4F5C\u8005\u786E\u8BA4\u548C\u539F\u59CB\u5BA1\u6838\u8BF4\u660E\u3002");
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    return save({
      ...entry,
      status,
      revision: entry.revision + 1,
      updatedAt: now,
      reviews: [...entry.reviews, { status, reviewer, reason, authorConfirmed, at: now, fromRevision: entry.revision }]
    });
  }
  function reviewedByAuthor(entry) {
    const review2 = entry.reviews?.at(-1);
    return entry.status === "author_verified" && review2?.status === "author_verified" && review2.authorConfirmed === true && review2.fromRevision + 1 === entry.revision;
  }
  function authorGapTechnique({ id, category } = {}) {
    if (!id && !category) return null;
    const candidates = id ? [lookup(id)] : entries().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
    for (const entry of candidates) {
      if (!reviewedByAuthor(entry) || category && entry.category !== category && !entry.category.startsWith(`${category}/`)) continue;
      const technique = entry.dimensionChanges?.gapFit;
      if (!technique) continue;
      const { trimFractions, relativeRotation, thicknessScale, insetScale, pivotVertex } = technique;
      const isVector = (value, length) => Array.isArray(value) && value.length === length && value.every(Number.isFinite);
      if (!isVector(relativeRotation, 3) || !Number.isFinite(thicknessScale) || thicknessScale <= 0 || !Number.isFinite(insetScale) || insetScale < 0 || trimFractions !== void 0 && (!isVector(trimFractions, 2) || trimFractions.some((value) => value < 0 || value >= 1)) || pivotVertex !== void 0 && (typeof pivotVertex !== "string" || !/^v[0-7]$/.test(pivotVertex))) continue;
      return {
        id: entry.id,
        revision: entry.revision,
        category: entry.category,
        relativeRotation,
        thicknessScale,
        insetScale,
        ...trimFractions !== void 0 && { trimFractions },
        ...pivotVertex !== void 0 && { pivotVertex }
      };
    }
    return null;
  }
  function terms(text) {
    const result = /* @__PURE__ */ new Set();
    for (const word of text.normalize("NFKC").toLowerCase().match(new RegExp("\\p{Script=Han}+|[a-z0-9]+", "gu")) || []) {
      if (new RegExp("^\\p{Script=Han}{2,}$", "u").test(word)) {
        for (let index = 1; index < word.length; index++) result.add(word.slice(index - 1, index + 1));
      } else result.add(word);
    }
    return result;
  }
  function searchScore(entry, query) {
    const keywords = terms(query);
    if (!keywords.size) return 0;
    const primary = `${entry.title} ${entry.category} ${(entry.tags || []).join(" ")}`;
    const supporting = [
      entry.summary,
      entry.applicableScenarios,
      entry.unsuitableScenarios,
      entry.prerequisites,
      entry.originalNotes,
      entry.mistakes,
      entry.repairs,
      entry.uvMethod,
      entry.recording?.recordingTerms
    ].flat().filter(Boolean).join(" ");
    const mainTerms = terms(primary);
    const supportTerms = terms(supporting);
    let score = 0;
    for (const keyword of keywords) score += mainTerms.has(keyword) ? 5 : supportTerms.has(keyword) ? 2 : 0;
    if (primary.normalize("NFKC").toLowerCase().includes(query.normalize("NFKC").toLowerCase())) score += 10;
    return score;
  }
  function search({ query = "", category, status = DEFAULT_STATUSES, offset = 0, limit: limit2 = 10 } = {}) {
    const results = entries().filter((entry) => (!category || entry.category === category || entry.category.startsWith(`${category}/`)) && status.includes(entry.status)).map((entry) => ({ entry, score: searchScore(entry, query.trim()) })).filter((item) => !query.trim() || item.score > 0).sort((a, b) => b.score - a.score || Number(b.entry.status === "author_verified") - Number(a.entry.status === "author_verified") || b.entry.updatedAt.localeCompare(a.entry.updatedAt) || a.entry.id.localeCompare(b.entry.id));
    return { total: results.length, offset, results: results.slice(offset, offset + limit2).map(({ entry, score }) => ({
      id: entry.id,
      title: entry.title,
      category: entry.category,
      author: entry.author,
      status: entry.status,
      revision: entry.revision,
      score,
      summary: entry.summary,
      applicableScenarios: entry.applicableScenarios,
      unsuitableScenarios: entry.unsuitableScenarios,
      prerequisites: entry.prerequisites,
      rotationParams: entry.rotationParams,
      vertexSelection: entry.vertexSelection,
      dimensionChanges: entry.dimensionChanges,
      uvMethod: entry.uvMethod,
      thumbnail: entry.afterImages?.[0] ?? entry.recording?.images.after[0] ?? entry.beforeImages?.[0] ?? entry.recording?.images.before[0],
      recordingId: entry.recordingId
    })) };
  }
  function get({ id, includeSteps = false, offset = 0, limit: limit2 = 30 }) {
    const entry = lookup(id);
    const { recordingTerms, ...recording } = entry.recording || {};
    const result = { ...entry, recording: entry.recording ? recording : void 0 };
    if (includeSteps && entry.recordingId) {
      const record = readRecording(entry.recordingId);
      result.steps = record.steps.slice(offset, offset + limit2);
      result.annotations = record.annotations.slice(offset, offset + limit2);
    }
    return result;
  }
  function preview({ id, step, limit: limit2 = 4 }) {
    const entry = get({ id });
    let before;
    let after;
    let row;
    if (step !== void 0) {
      if (!entry.recordingId) throw new Error("\u77E5\u8BC6\u6761\u76EE\u6CA1\u6709\u5173\u8054\u5F55\u5236\u3002");
      row = readRecording(entry.recordingId).steps[step - 1];
      if (!row) throw new Error(`\u5F55\u5236\u6CA1\u6709\u7B2C ${step} \u6B65\u3002`);
      before = imagesFrom(entry.recordingId, row, "before");
      after = imagesFrom(entry.recordingId, row, "after");
    } else {
      before = entry.beforeImages ?? entry.recording?.images.before ?? [];
      after = entry.afterImages ?? entry.recording?.images.after ?? [];
    }
    const refs = before.flatMap((image, index) => [image, after[index]].filter(Boolean)).concat(after.slice(before.length));
    const result = {
      id,
      title: entry.title,
      status: entry.status,
      source: entry.recordingId,
      step: row,
      rotationParams: entry.rotationParams,
      vertexSelection: entry.vertexSelection,
      uvMethod: entry.uvMethod,
      originalNotes: entry.originalNotes,
      unsuitableScenarios: entry.unsuitableScenarios,
      images: refs.slice(0, limit2)
    };
    if (!refs.length) return result;
    return { content: [
      { type: "text", text: JSON.stringify(result) },
      ...result.images.map((ref) => recordingImage(ref.recordingId, ref.file))
    ] };
  }
  async function replayKnowledge({ id, ...args }) {
    const entry = lookup(id);
    if (!entry.recordingId) throw new Error("\u77E5\u8BC6\u6761\u76EE\u6CA1\u6709\u53EF\u56DE\u653E\u7684\u6570\u636E\u3002");
    return { ...await replayRecording({ ...args, id: entry.recordingId }), knowledgeId: id, status: entry.status };
  }
  var LOCAL_AXES = ["x", "y", "z"];
  var ADAPTABLE_OPERATIONS = /* @__PURE__ */ new Map([
    ["resize", "resize_from_anchor"],
    ["resize_from_anchor", "resize_from_anchor"],
    ["adaptive_vertex_extrude", "adaptive_vertex_extrude"],
    ["vertex_pivot_extrude", "adaptive_vertex_extrude"],
    ["kink_extrude", "adaptive_vertex_extrude"],
    ["create_bent_cube_chain", "create_bent_cube_chain"]
  ]);
  var ADAPT_EPSILON = 1e-6;
  var MAX_SHAPE_DISTORTION = 4;
  var UV_GEOMETRY_AXES = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
  function finiteVector(value) {
    return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
  }
  function localSize(node) {
    if (finiteVector(node?.from) && finiteVector(node?.to)) return node.to.map((value, axis) => value - node.from[axis]);
    const dimensions = node?.localDimensions ?? node?.dimensions;
    return finiteVector(dimensions) ? dimensions : null;
  }
  function axisNumber(value) {
    return [0, 1, 2].includes(value) ? value : LOCAL_AXES.indexOf(typeof value === "string" ? value.replace(/^local_/, "") : "");
  }
  function longestAxis2(size) {
    return size.indexOf(Math.max(...size));
  }
  function adaptationError(code, message, details) {
    throw modelError(code, message, details);
  }
  function sourceBefore(record, row, id) {
    if (typeof id !== "string") return null;
    if (Object.hasOwn(row.before?.nodes ?? {}, id)) return row.before.nodes[id];
    for (let index = row.step - 2; index >= 0; index--) {
      const previous = record.steps[index];
      if (Object.hasOwn(previous.after?.nodes ?? {}, id)) return previous.after.nodes[id];
      if (Object.hasOwn(previous.before?.nodes ?? {}, id)) return null;
    }
    const initial = record.manifest.initial?.nodes ?? {};
    return Object.hasOwn(initial, id) ? initial[id] : null;
  }
  function chooseAdaptationStep(rows, step) {
    if (step !== void 0) {
      const row = rows[step - 1];
      if (row && ADAPTABLE_OPERATIONS.has(row.operation)) return row;
      adaptationError("UNSUPPORTED_ADAPTATION_STEP", "\u8BE5\u6B65\u9AA4\u6CA1\u6709\u53EF\u8FC1\u79FB\u7684\u5C40\u90E8\u7F29\u653E\u6216\u5EF6\u5C55\u53C2\u6570\u3002", { step });
    }
    const supported = rows.filter((row) => ADAPTABLE_OPERATIONS.has(row.operation));
    if (supported.length === 1) return supported[0];
    if (supported.length > 1) adaptationError(
      "AMBIGUOUS_ADAPTATION_STEP",
      "\u6761\u76EE\u6709\u591A\u4E2A\u53EF\u5206\u6790\u6B65\u9AA4\uFF0C\u8BF7\u6307\u5B9A step\u3002",
      { steps: supported.map((row) => ({ step: row.step, operation: row.operation })) }
    );
    adaptationError("NO_ADAPTATION_EVIDENCE", "\u6761\u76EE\u7F3A\u5C11\u53EF\u8FC1\u79FB\u7684\u5C40\u90E8\u7F29\u653E\u6216\u5EF6\u5C55\u793A\u8303\u3002");
  }
  function sourceTechnique(entry, step) {
    if (!entry.recordingId) {
      const rows2 = (entry.operationSequence ?? []).map((parameters, index) => ({
        step: index + 1,
        operation: parameters?.type ?? parameters?.operation,
        parameters
      }));
      const row2 = chooseAdaptationStep(rows2, step);
      return { row: row2, raw: row2.parameters, source: entry.sourceStructure, sourceId: null, created: [] };
    }
    const record = readRecording(entry.recordingId);
    const rows = record.steps.map((row2, index) => ({ ...row2, step: index + 1 }));
    const row = chooseAdaptationStep(rows, step);
    const raw = row.semantic?.args ?? row.parameters ?? {};
    const beforeNodes = row.before?.nodes ?? {};
    const afterNodes = row.after?.nodes ?? {};
    const selected = row.before?.selected ?? [];
    const inPlace = Object.keys(beforeNodes).filter((id) => beforeNodes[id].type === "cube" && afterNodes[id]?.type === "cube");
    const reshape = ADAPTABLE_OPERATIONS.get(row.operation) === "resize_from_anchor";
    const sourceId = raw.source ?? raw.id ?? raw.sourceCubeId ?? raw.sourceCube ?? (reshape && inPlace.length === 1 ? inPlace[0] : selected.length === 1 ? selected[0] : null);
    const source = sourceBefore(record, row, sourceId);
    if (!source || source.type !== "cube") adaptationError("SOURCE_CUBE_UNRESOLVED", "\u5F55\u5236\u6B65\u9AA4\u65E0\u6CD5\u786E\u5B9A\u552F\u4E00\u7684\u539F\u59CB\u65B9\u5757\u3002", { step: row.step });
    const actualCreated = Object.keys(afterNodes).filter((id) => !Object.hasOwn(beforeNodes, id) && afterNodes[id].type === "cube");
    const recordedCreated = raw.createdCubeId ?? raw.createdCube;
    const keys = row.semantic?.created ?? (recordedCreated ? [recordedCreated] : actualCreated);
    const geometryChanged = (a, b) => !b || ["type", "parent", "from", "to", "origin", "rotation", "inflate", "matrix", "dimensions"].some((field) => JSON.stringify(a[field]) !== JSON.stringify(b[field]));
    const unrelated = Object.keys(beforeNodes).filter((id) => (!reshape || id !== sourceId) && geometryChanged(beforeNodes[id], afterNodes[id]));
    const createdGroups = Object.keys(afterNodes).some((id) => !Object.hasOwn(beforeNodes, id) && afterNodes[id].type !== "cube");
    if (unrelated.length || createdGroups || reshape && (!afterNodes[sourceId] || actualCreated.length)) {
      adaptationError("INCOMPATIBLE_SOURCE_STRUCTURE", "\u6B65\u9AA4\u540C\u65F6\u6539\u53D8\u4E86\u5176\u4ED6\u65B9\u5757\u51E0\u4F55\u6216\u5C42\u7EA7\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5355\u65B9\u5757\u6280\u5DE7\u3002", { affected: unrelated });
    }
    if (new Set(keys).size !== actualCreated.length || keys.some((id) => !actualCreated.includes(id)) || !reshape && !actualCreated.length) {
      adaptationError("INCONSISTENT_RECORDING", "\u6B65\u9AA4\u751F\u6210\u7684\u65B9\u5757\u4E0E\u5F55\u5236\u53C2\u6570\u4E0D\u4E00\u81F4\u3002", { step: row.step });
    }
    return {
      row,
      raw,
      source,
      sourceId,
      after: afterNodes[sourceId],
      created: keys.map((id) => afterNodes[id]),
      sourceEulerOrder: globalThis.Formats?.[record.manifest.format]?.euler_order
    };
  }
  function normalizeResize({ row, raw, source, after }, size) {
    let axis = axisNumber(raw.axis);
    let amount = raw.amount;
    let anchor = raw.anchor;
    if (after) {
      const afterSize = localSize(after);
      if (!afterSize) adaptationError("INCONSISTENT_RECORDING", "\u7F29\u653E\u6B65\u9AA4\u7F3A\u5C11\u64CD\u4F5C\u540E\u7684\u5C40\u90E8\u5C3A\u5BF8\u3002");
      const changed = afterSize.map((value, i) => Math.abs(value) - size[i]);
      const axes = changed.flatMap((value, i) => Math.abs(value) > ADAPT_EPSILON ? [i] : []);
      if (axes.length !== 1 || axis !== -1 && axis !== axes[0] || source.parent !== after.parent || JSON.stringify(source.origin) !== JSON.stringify(after.origin) || JSON.stringify(source.rotation) !== JSON.stringify(after.rotation) || source.inflate !== after.inflate || finiteVector(source.from) && finiteVector(after.from) && [0, 1, 2].some((i) => i !== axes[0] && (source.from[i] !== after.from[i] || source.to[i] !== after.to[i]))) {
        adaptationError("INCOMPATIBLE_SOURCE_STRUCTURE", "\u5F55\u5236\u5305\u542B\u591A\u8F74\u7F29\u653E\u3001\u4F4D\u79FB\u6216\u59FF\u6001\u53D8\u5316\uFF0C\u65E0\u6CD5\u63D0\u53D6\u5355\u8F74\u951A\u5B9A\u64CD\u4F5C\u3002");
      }
      axis = axes[0];
      if (Math.sign(afterSize[axis]) !== Math.sign(localSize(source)[axis])) {
        adaptationError("INCOMPATIBLE_SOURCE_STRUCTURE", "\u5F55\u5236\u4E2D\u7684\u81EA\u7531\u7AEF\u8D8A\u8FC7\u951A\u70B9\u6216\u7F29\u653E\u81F3\u96F6\u3002");
      }
      if (Number.isFinite(amount) && Math.abs(amount - changed[axis]) > ADAPT_EPSILON) {
        adaptationError("INCONSISTENT_RECORDING", "\u5F55\u5236\u7684\u7F29\u653E\u53C2\u6570\u4E0E\u5B9E\u9645\u5C3A\u5BF8\u53D8\u5316\u4E0D\u4E00\u81F4\u3002");
      }
      amount = changed[axis];
      if (row.operation === "resize") {
        const fixedFrom = Math.abs(source.from[axis] - after.from[axis]) <= ADAPT_EPSILON;
        const fixedTo = Math.abs(source.to[axis] - after.to[axis]) <= ADAPT_EPSILON;
        if (fixedFrom === fixedTo) adaptationError("SOURCE_ANCHOR_UNRESOLVED", "\u65E0\u6CD5\u4ECE\u5F55\u5236\u786E\u8BA4\u7F29\u653E\u65F6\u56FA\u5B9A\u7684\u5C40\u90E8\u7AEF\u70B9\u3002");
        anchor = { type: "side", side: fixedTo ? "to" : "from" };
      }
    }
    if (axis === -1 && raw.axis === void 0) axis = longestAxis2(size);
    if (!Number.isFinite(amount) || !(size[axis] > ADAPT_EPSILON) || size[axis] + amount <= ADAPT_EPSILON) {
      adaptationError("INVALID_RELATIVE_RESIZE", "\u6765\u6E90\u5C3A\u5BF8\u6216\u7F29\u653E\u53C2\u6570\u65E0\u6CD5\u5F62\u6210\u6709\u6548\u7684\u5C40\u90E8\u6BD4\u4F8B\u3002");
    }
    if (!anchor) {
      const fixedTo = finiteVector(source.origin) && finiteVector(source.from) && finiteVector(source.to) && Math.abs(source.origin[axis] - source.to[axis]) < Math.abs(source.origin[axis] - source.from[axis]);
      anchor = { type: "side", side: fixedTo ? "to" : "from" };
    }
    return { axis, amountRatio: amount / size[axis], anchor };
  }
  function normalizeExtrusions({ row, raw, created, source, sourceEulerOrder }, size, type) {
    const chain = type === "create_bent_cube_chain";
    const steps = chain ? raw.segments : [raw];
    if (!Array.isArray(steps) || !steps.length || steps.length > 32 || created.length && created.length !== steps.length) {
      adaptationError("INCONSISTENT_RECORDING", "\u5EF6\u5C55\u6BB5\u53C2\u6570\u4E0E\u5F55\u5236\u751F\u6210\u7684\u65B9\u5757\u6570\u4E0D\u5339\u914D\uFF0C\u6216\u8D85\u8FC7 32 \u6BB5\u9884\u89C8\u4E0A\u9650\u3002");
    }
    let previousSize = size;
    let previousAxis;
    const defaults2 = raw.segmentDefaults ?? {};
    return steps.map((segment, index) => {
      const params = { ...defaults2, ...segment };
      const legacy = row.operation === "kink_extrude" || row.operation === "vertex_pivot_extrude";
      let direction = params.direction;
      if (legacy && [1, -1].includes(params.directionSign)) direction = params.directionSign === 1 ? "positive" : "negative";
      if (Array.isArray(direction) || params.coordinateSpace && params.coordinateSpace !== "local") {
        adaptationError("WORLD_SPACE_DIRECTION", "\u6B65\u9AA4\u4F7F\u7528\u4E16\u754C\u5750\u6807\u65B9\u5411\uFF0C\u65E0\u6CD5\u786E\u8BA4\u8DE8\u5DE5\u7A0B\u7684\u5C40\u90E8\u65B9\u5411\u3002", { segment: index + 1 });
      }
      const directedAxis = typeof direction === "string" && /^[+-][xyz]$/.test(direction) ? direction[1] : void 0;
      const requestedAxis = directedAxis ?? params.axis ?? params.extensionAxis ?? previousAxis ?? "auto";
      const axis = requestedAxis === "auto" ? longestAxis2(previousSize) : axisNumber(requestedAxis);
      const section = [0, 1, 2].filter((component) => component !== axis);
      const rotation = (legacy ? params.relativeRotation : params.rotation) ?? [0, 0, 0];
      const order = params.eulerOrder ?? sourceEulerOrder;
      if (axis === -1 || !finiteVector(rotation) || order && rotation.some(Boolean) && order !== (globalThis.Format?.euler_order || "ZYX")) {
        adaptationError("INCOMPATIBLE_LOCAL_FRAME", "\u5EF6\u5C55\u8F74\u3001\u5C40\u90E8\u65CB\u8F6C\u6216\u6B27\u62C9\u89D2\u987A\u5E8F\u4E0E\u76EE\u6807\u683C\u5F0F\u4E0D\u517C\u5BB9\u3002", { segment: index + 1 });
      }
      const recordedSize = localSize(created[index])?.map(Math.abs) ?? params.targetSize;
      const overlap = Math.min(params.overlap ?? 0, params.maxOverlap ?? Infinity);
      const length = recordedSize ? recordedSize[axis] - overlap : params.length ?? Math.max(1, previousSize[axis]);
      const taper = params.taper ?? 1;
      const width = recordedSize?.[section[0]] ?? (params.width ?? previousSize[section[0]]) * taper;
      const thickness = recordedSize?.[section[1]] ?? (params.thickness ?? previousSize[section[1]]) * taper;
      if (![length, width, thickness, overlap].every(Number.isFinite) || length <= ADAPT_EPSILON || width < 0 || thickness < 0 || overlap < 0 || !(previousSize[axis] > ADAPT_EPSILON) || created[index] && created[index].parent !== source.parent) {
        adaptationError("INCOMPATIBLE_SOURCE_STRUCTURE", "\u5EF6\u5C55\u5C3A\u5BF8\u3001\u91CD\u53E0\u91CF\u6216\u6765\u6E90\u7236\u9AA8\u9ABC\u4E0D\u9002\u5408\u5C40\u90E8\u8FC1\u79FB\u3002", { segment: index + 1 });
      }
      const vertex = params.vertex ?? params.corner ?? (index === 0 ? raw.vertex ?? raw.corner : void 0) ?? (legacy ? params.anchor?.corner ?? params.selectedCorner : void 0);
      if (legacy && (vertex === void 0 || params.extensionAxis === void 0 || ![1, -1].includes(params.directionSign) || row.operation === "kink_extrude" && !finiteVector(params.relativeRotation))) {
        adaptationError("SOURCE_ANCHOR_UNRESOLVED", "\u65E7\u7248\u5F55\u5236\u7F3A\u5C11\u660E\u786E\u7684\u5EF6\u5C55\u8F74\u3001\u89D2\u70B9\u6216\u5C40\u90E8\u8F6C\u89D2\u3002", { segment: index + 1 });
      }
      const pivotMode = params.pivotMode ?? (legacy && params.anchor?.type === "face_center" ? "face_center" : void 0);
      const ratios = {
        length: length / previousSize[axis],
        overlap: overlap / previousSize[axis],
        width: previousSize[section[0]] > ADAPT_EPSILON ? width / previousSize[section[0]] : null,
        thickness: previousSize[section[1]] > ADAPT_EPSILON ? thickness / previousSize[section[1]] : null
      };
      previousSize = recordedSize ?? previousSize.map((_, component) => component === axis ? length + overlap : component === section[0] ? width : thickness);
      previousAxis = axis;
      return {
        axis,
        section,
        length,
        width,
        thickness,
        overlap,
        ratios,
        rotation,
        direction,
        vertex,
        pivotMode,
        pivotEdge: params.pivotEdge,
        invert: params.invert,
        lockVertex: params.lockVertex
      };
    });
  }
  function localScale(sourceSize, targetSize) {
    if (!targetSize || targetSize.some((value, axis) => {
      const from = sourceSize[axis];
      return Math.abs(from) <= ADAPT_EPSILON !== Math.abs(value) <= ADAPT_EPSILON || Math.abs(from) > ADAPT_EPSILON && Math.sign(value) !== Math.sign(from);
    })) adaptationError("INCOMPATIBLE_TARGET_AXES", "\u76EE\u6807\u7684\u5C40\u90E8\u8F74\u5411\u6216\u96F6\u539A\u5EA6\u62D3\u6251\u4E0E\u793A\u8303\u4E0D\u540C\u3002");
    const scales = sourceSize.map((value, axis) => Math.abs(value) <= ADAPT_EPSILON ? null : targetSize[axis] / value);
    const active3 = scales.filter((value) => value !== null);
    if (active3.length < 2 || active3.some((value) => !Number.isFinite(value)) || Math.max(...active3) / Math.min(...active3) > MAX_SHAPE_DISTORTION) {
      adaptationError("INCOMPATIBLE_TARGET_PROPORTIONS", "\u76EE\u6807\u7684\u5404\u5C40\u90E8\u8F74\u6BD4\u4F8B\u76F8\u5DEE\u8FC7\u5927\uFF0C\u65E0\u6CD5\u53EF\u9760\u8FC1\u79FB\u3002", { maxRelativeDistortion: MAX_SHAPE_DISTORTION, scales });
    }
    return scales;
  }
  function adaptedOperation(type, technique, target, scales, preserveAnchors) {
    if (type === "resize_from_anchor") {
      const { axis, amountRatio, anchor } = technique;
      return {
        source: target.uuid,
        axis,
        amount: Math.abs(localSize(target)[axis]) * amountRatio,
        ...preserveAnchors && { anchor }
      };
    }
    const segments = technique.map(({ axis, section, length, width, thickness, overlap, rotation, direction, invert, vertex, pivotMode, pivotEdge, lockVertex }) => {
      const [widthAxis, thicknessAxis] = section;
      if (scales[widthAxis] === null && width > ADAPT_EPSILON || scales[thicknessAxis] === null && thickness > ADAPT_EPSILON) {
        adaptationError("INCOMPATIBLE_TARGET_SECTION", "\u96F6\u539A\u5EA6\u5C40\u90E8\u8F74\u4E0A\u7F3A\u5C11\u53EF\u9760\u7684\u622A\u9762\u7F29\u653E\u4F9D\u636E\u3002");
      }
      return {
        axis,
        length: length * scales[axis],
        ...width > ADAPT_EPSILON && { width: width * scales[widthAxis] },
        ...thickness > ADAPT_EPSILON && { thickness: thickness * scales[thicknessAxis] },
        overlap: overlap * scales[axis],
        rotation,
        direction,
        invert,
        ...preserveAnchors && { vertex, pivotMode, pivotEdge, lockVertex }
      };
    });
    return {
      source: target.uuid,
      ...type === "create_bent_cube_chain" ? { segments } : segments[0],
      inheritUVScale: false,
      uvLayout: "share"
    };
  }
  function uvAdaptation(reference, shape) {
    const size = shape.to.map((to, axis) => Math.abs((to - shape.from[axis] + 2 * (shape.inflate ?? 0)) * (shape.stretch?.[axis] ?? 1)));
    return reference.faces.map(({ face, sample: sample2, role, physicalPixelsPerUnit, pixelSize, logicalStep, rotation }) => ({
      face,
      sample: sample2,
      role,
      rotation,
      logicalStep,
      physicalPixelsPerUnit: sample2 === "pattern" ? physicalPixelsPerUnit : null,
      pixelSize: sample2 === "solid" ? pixelSize : sample2 === "pattern" ? UV_GEOMETRY_AXES[face].map((axis, i) => size[axis] > ADAPT_EPSILON ? Math.max(1, Math.round(size[axis] * physicalPixelsPerUnit[i])) : null) : null
    }));
  }
  function adaptationGeometry(target, type, params, plan, uvReference) {
    const sourceGeometry = geometryFor(target, { pose: "edit" });
    let previous = sourceGeometry;
    const replacement = type === "resize_from_anchor";
    const proposed = replacement ? plan.replacements : plan.candidates;
    const stepOperations = params.segments ?? [params];
    return proposed.map(({ spec }, index) => {
      const shape = replacement ? {
        from: target.from,
        to: target.to,
        origin: target.origin,
        rotation: target.rotation,
        inflate: target.inflate,
        stretch: target.stretch,
        rescale: target.rescale,
        mesh: target.mesh,
        ...spec
      } : spec;
      const next = geometryForSpec(shape, target.parent, { pose: "edit" });
      const anchors = replacement ? previous.vertices.flatMap((point, i) => point.distanceTo(next.vertices[i]) <= ADAPT_EPSILON ? [{ vertex: `v${i}`, worldPosition: point.toArray() }] : []) : [{
        mode: stepOperations[index].pivotEdge !== void 0 ? "edge" : stepOperations[index].pivotMode ?? "vertex",
        worldPosition: next.worldPivot.toArray(),
        axialOverlap: stepOperations[index].overlap,
        coincidentSourceVertices: previous.vertices.flatMap((point, i) => point.distanceTo(next.worldPivot) <= ADAPT_EPSILON ? [`v${i}`] : []),
        coincidentCreatedVertices: next.vertices.flatMap((point, i) => point.distanceTo(next.worldPivot) <= ADAPT_EPSILON ? [`v${i}`] : [])
      }];
      previous = next;
      return {
        index: index + 1,
        parent: target.parent?.uuid ?? null,
        name: shape.name ?? target.name,
        from: shape.from,
        to: shape.to,
        origin: shape.origin,
        rotation: shape.rotation,
        localDimensions: localSize(shape).map(Math.abs),
        worldVertices: next.vertices.map((point) => point.toArray()),
        anchors,
        ...uvReference && { uv: uvAdaptation(uvReference, shape) }
      };
    });
  }
  function adaptKnowledge(input, schemas2) {
    const { knowledgeId, step, targets, preserveAnchors = true, inheritUVDensity = true, includeChildren = true, views: views2 } = input;
    const state = checkProject({ ...input, modes: ["edit"] });
    const entry = lookup(knowledgeId);
    const provenance = {
      ...state,
      knowledgeId,
      knowledgeRevision: entry.revision,
      recordingId: entry.recordingId ?? null,
      sourceStatus: entry.status === "author_verified" && !reviewedByAuthor(entry) ? "experimental" : entry.status,
      status: "inferred",
      authorReviewed: false,
      previewOnly: true,
      applied: false,
      scaleMode: "relative",
      preserveAnchors
    };
    const report = (code, error, details) => ({ ok: false, compatible: false, ...provenance, code, error, ...details && { details } });
    if (input.previewOnly === false) return report("ADAPTATION_PREVIEW_ONLY", "\u77E5\u8BC6\u8FC1\u79FB\u53EA\u63D0\u4F9B\u5C40\u90E8\u51E0\u4F55\u9884\u89C8\uFF0C\u8BF7\u5BA1\u6838\u540E\u9009\u62E9\u76F8\u5E94\u7684\u5EFA\u6A21\u64CD\u4F5C\u3002");
    if (entry.status === "rejected") return report("KNOWLEDGE_REJECTED", "\u8BE5\u77E5\u8BC6\u6761\u76EE\u5DF2\u88AB\u4F5C\u8005\u5426\u5B9A\u3002");
    let evidence, type, technique, sourceSize;
    try {
      evidence = sourceTechnique(entry, step);
      type = ADAPTABLE_OPERATIONS.get(evidence.row.operation);
      sourceSize = localSize(evidence.source);
      if (!sourceSize || sourceSize.filter((value) => Math.abs(value) > ADAPT_EPSILON).length < 2) {
        adaptationError("INCOMPATIBLE_SOURCE_STRUCTURE", "\u6765\u6E90\u7F3A\u5C11\u53EF\u9A8C\u8BC1\u7684\u5C40\u90E8\u5C3A\u5BF8\uFF0C\u6216\u7ED3\u6784\u9000\u5316\u4E3A\u7EBF\u3001\u70B9\u3002");
      }
      const size = sourceSize.map(Math.abs);
      technique = type === "resize_from_anchor" ? normalizeResize(evidence, size) : normalizeExtrusions(evidence, size, type);
    } catch (error) {
      if (!error.code && !entry.recordingId) throw error;
      return report(error.code ?? "RECORDING_UNREADABLE", error.message, error.details);
    }
    const cubes = resolveCubes(targets, { includeChildren });
    if (!cubes.length) return report("NO_ADAPTATION_TARGETS", "\u6CA1\u6709\u627E\u5230\u7528\u4E8E\u8FC1\u79FB\u7684\u76EE\u6807\u65B9\u5757\u3002");
    if (cubes.length > 32) return report("TOO_MANY_ADAPTATION_TARGETS", "\u4E00\u6B21\u9884\u89C8\u6700\u591A\u53EF\u5206\u6790 32 \u4E2A\u76EE\u6807\u65B9\u5757\u3002", { count: cubes.length });
    const uvReferences = inheritUVDensity ? sampleUvDensities(cubes) : [];
    const display = { replacements: [], candidates: [] };
    const results = cubes.map((cube, index) => {
      const target = { targetId: cube.uuid, name: cube.name, localDimensions: localSize(cube)?.map(Math.abs) };
      try {
        if (cube.locked) adaptationError("TARGET_LOCKED", "\u76EE\u6807\u65B9\u5757\u5DF2\u9501\u5B9A\u3002");
        const scales = localScale(sourceSize, localSize(cube));
        const params = schemas2.get(type).parse(adaptedOperation(type, technique, cube, scales, preserveAnchors));
        const { adaptationPreview: plan } = modelingPreparers[type](params);
        const uvReference = uvReferences[index];
        const shapes = adaptationGeometry(cube, type, params, plan, uvReference);
        display.replacements.push(...plan.replacements ?? []);
        display.candidates.push(...plan.candidates ?? []);
        const hasUsableSamples = uvReference?.faces.some((face) => ["pattern", "solid"].includes(face.sample));
        const uvPolicy = hasUsableSamples && type !== "resize_from_anchor" ? {
          mode: "inherit_author_style",
          reference: cube.uuid,
          independent: true,
          copyPixels: true,
          allowGrowth: false
        } : void 0;
        const uv = uvReference ? { reference: cube.uuid, layoutStatus: "unplanned", bodyDensity: uvReference.density, hasUsableSamples } : void 0;
        const operation = uvPolicy ? { ...params, uvLayout: "independent", uvPolicy } : params;
        return { ...target, compatible: true, localScale: scales, operation: { type, ...operation }, shapes, uv };
      } catch (error) {
        return { ...target, compatible: false, code: error.code ?? "INVALID_ADAPTATION_PARAMETERS", error: error.message, details: error.details };
      }
    });
    const compatible = results.every((item) => item.compatible);
    const relativeParameters = type === "resize_from_anchor" ? { ...technique, axis: `local_${LOCAL_AXES[technique.axis]}` } : technique.map(({ axis, section, ratios, rotation, direction, invert, vertex, pivotMode, pivotEdge }) => ({
      axis: `local_${LOCAL_AXES[axis]}`,
      sectionAxes: section.map((index) => `local_${LOCAL_AXES[index]}`),
      ratios,
      rotation,
      direction,
      invert,
      anchor: { vertex, pivotMode: pivotEdge === void 0 ? pivotMode ?? "vertex" : "edge", pivotEdge }
    }));
    const summary2 = {
      ok: compatible,
      compatible,
      ...provenance,
      step: evidence.row.step,
      operation: type,
      relativeParameters,
      source: {
        cubeId: evidence.sourceId,
        name: evidence.source.name,
        operation: evidence.row.operation,
        localDimensions: sourceSize.map(Math.abs)
      },
      targets: results,
      ...!compatible && { code: "INCOMPATIBLE_ADAPTATION", error: "\u90E8\u5206\u6216\u5168\u90E8\u76EE\u6807\u65E0\u6CD5\u4F7F\u7528\u8FD9\u9879\u5C40\u90E8\u6280\u5DE7\uFF0C\u8BF7\u67E5\u770B\u76EE\u6807\u8BCA\u65AD\u3002" }
    };
    if (!compatible || !views2?.length) return summary2;
    try {
      const rendered = renderComponent(cubes, { views: views2, width: 320, height: 320, compare: true, pose: "edit" }, display);
      const images = rendered.images.map(({ image }) => ({ type: "image", data: image.slice(image.indexOf(",") + 1), mimeType: "image/png" }));
      return { content: [{ type: "text", text: JSON.stringify({ ...summary2, views: rendered.views }) }, ...images] };
    } catch (error) {
      return { ...summary2, renderError: { code: error.code ?? "ADAPTATION_RENDER_FAILED", message: error.message } };
    }
  }
  function knowledgeTools(z) {
    const id = z.string().min(1);
    const category = z.string().min(1).max(120);
    const status = z.enum(STATUSES);
    const text = z.string().min(1);
    const textList = z.array(z.string()).max(100).optional();
    const image = z.object({ recordingId: id, file: text });
    const fields2 = {
      title: text,
      category,
      author: z.string().optional(),
      summary: z.string().optional(),
      tags: textList,
      applicableScenarios: textList,
      unsuitableScenarios: textList,
      prerequisites: textList,
      sourceStructure: z.unknown().optional(),
      operationSequence: z.array(z.unknown()).max(1e3).optional(),
      vertexSelection: z.unknown().optional(),
      rotationParams: z.unknown().optional(),
      dimensionChanges: z.unknown().optional(),
      uvMethod: z.string().optional(),
      beforeImages: z.array(image).max(12).optional(),
      afterImages: z.array(image).max(12).optional(),
      mistakes: textList,
      repairs: textList,
      recordingId: id.nullable().optional(),
      originalNotes: z.string().optional()
    };
    const page = { offset: z.number().int().min(0).optional(), limit: z.number().int().min(1).max(100).optional() };
    const expectedRevision = z.number().int().min(1).optional();
    const adaptationSchemas = new Map(modelingTools(z).filter((tool2) => [...ADAPTABLE_OPERATIONS.values()].includes(tool2.name)).map((tool2) => [tool2.name, tool2.parameters]));
    const tool = (name2, description, schema, execute2) => ({ name: `knowledge_${name2}`, description, parameters: z.object(schema), execute: execute2 });
    return [
      tool("search", "\u6309\u4E2D\u6587\u6216\u82F1\u6587\u5173\u952E\u8BCD\u3001\u5206\u7C7B\u548C\u5BA1\u6838\u72B6\u6001\u68C0\u7D22\u672C\u5730\u5EFA\u6A21\u7ECF\u9A8C\u3002\u9ED8\u8BA4\u9690\u85CF\u5DF2\u5426\u5B9A\u7684\u6761\u76EE\u3002", {
        query: z.string().optional(),
        category: category.optional(),
        status: z.array(status).min(1).max(4).optional(),
        ...page
      }, search),
      tool("get", "\u8BFB\u53D6\u77E5\u8BC6\u6761\u76EE\u7684\u4F5C\u8005\u539F\u6587\u3001\u53C2\u6570\u3001\u5BA1\u6838\u5386\u53F2\u53CA\u53EF\u9009\u56DE\u653E\u6B65\u9AA4\u3002", { id, ...page, includeSteps: z.boolean().optional() }, get),
      tool("preview", "\u8BFB\u53D6\u5EFA\u6A21\u7ECF\u9A8C\u7684\u64CD\u4F5C\u524D\u540E\u622A\u56FE\u53CA\u76F8\u5173\u53C2\u6570\u3002", {
        id,
        step: z.number().int().min(1).optional(),
        limit: z.number().int().min(1).max(12).optional()
      }, preview),
      tool("adapt", "\u6309\u5F55\u5236\u6216\u77E5\u8BC6\u6761\u76EE\u7684\u5C40\u90E8\u5C3A\u5BF8\u6BD4\u4F8B\u9884\u89C8\u5355\u8F74\u7F29\u653E\u3001\u9876\u70B9\u5EF6\u5C55\u53CA\u66F2\u6298\u94FE\uFF0C\u62A5\u544A\u951A\u70B9\u548C\u4E0D\u517C\u5BB9\u76EE\u6807\u3002\u7ED3\u679C\u4E3A\u63A8\u65AD\u3002", {
        ...projectParameters(z),
        knowledgeId: id,
        step: z.number().int().min(1).optional(),
        targets: z.array(id).min(1).max(32),
        scaleMode: z.literal("relative").optional(),
        preserveAnchors: z.boolean().optional(),
        inheritUVDensity: z.boolean().optional(),
        includeChildren: z.boolean().optional(),
        previewOnly: z.boolean().optional(),
        views: z.array(z.enum([
          "front",
          "back",
          "left",
          "right",
          "top",
          "bottom",
          "iso_front_left",
          "iso_front_right",
          "iso_bottom_left",
          "isometric",
          "north",
          "south",
          "west",
          "east"
        ])).min(1).max(4).optional()
      }, (args) => adaptKnowledge(args, adaptationSchemas)),
      tool("replay", "\u5728\u72EC\u7ACB\u5DE5\u7A0B\u4E2D\u56DE\u653E\u5173\u8054\u7684\u6559\u5B66\u5F55\u5236\u3002\u6B65\u9AA4 0 \u4E3A\u521D\u59CB\u6A21\u578B\u3002", {
        id,
        step: z.number().int().min(0).optional(),
        action: z.enum(["seek", "next", "previous", "play", "pause"]).optional(),
        speed: z.number().min(0.1).max(8).optional()
      }, replayKnowledge),
      tool("add", "\u65B0\u589E\u8BD5\u9A8C\u6216\u63A8\u65AD\u6761\u76EE\u3002\u53EF\u5173\u8054\u672C\u5730\u5EFA\u6A21\u5F55\u5236\u3002", { ...fields2, status: z.enum(["experimental", "inferred"]).optional() }, add),
      tool(
        "update",
        "\u4FEE\u6539\u77E5\u8BC6\u6761\u76EE\u3002\u5DF2\u9A8C\u8BC1\u5185\u5BB9\u53D8\u66F4\u540E\u81EA\u52A8\u56DE\u5230\u8BD5\u9A8C\u72B6\u6001\u3002",
        { ...fields2, title: text.optional(), category: category.optional(), id, expectedRevision },
        update
      ),
      tool(
        "review",
        "\u8BB0\u5F55\u5BA1\u6838\u6765\u6E90\u53CA\u539F\u59CB\u8BF4\u660E\u3002\u4F5C\u8005\u8BA4\u53EF\u6216\u5426\u5B9A\u9700\u8981\u660E\u786E\u63D0\u4F9B\u4F5C\u8005\u7684\u786E\u8BA4\u3002",
        { id, status, reviewer: text, reason: text, authorConfirmed: z.boolean().optional(), expectedRevision },
        review
      )
    ];
  }

  // src/gap.js
  var EPS3 = 1e-7;
  var CONTACT = 2e-5;
  var XYZ = ["x", "y", "z"];
  var STAGED = /* @__PURE__ */ new Map();
  var MAX_STAGED = 24;
  var PARTITIONS = {
    1: [[0, 1]],
    2: [[0, 0.5], [0.5, 1]],
    3: [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]]
  };
  var TETRAHEDRA = [[0, 1, 3, 7], [0, 3, 2, 7], [0, 2, 6, 7], [0, 6, 4, 7], [0, 4, 5, 7], [0, 5, 1, 7]];
  var SIDE_QUADS = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 2, 6, 4], [1, 5, 7, 3]];
  var WEIGHTS = {
    coverage: 8,
    protrusion: 4,
    overlap: 0,
    cubeCount: 0.2,
    thickness: 0.5,
    contour: 0.35,
    uvDensity: 0.25,
    sourceResize: 0.6,
    visibleGap: 10,
    occlusion: 6,
    zFighting: 2,
    inset: 0.35
  };
  var SCORE_MODES = {
    strict_geometry: { protrusion: 8, visibleGap: 12, occlusion: 10, zFighting: 4 },
    ysm_artistic: {},
    author_style: { thickness: 0.8, contour: 0.85, uvDensity: 0.55 }
  };
  var VIEW_DIRECTIONS = {
    front: [0, 0, -1],
    back: [0, 0, 1],
    left: [-1, 0, 0],
    right: [1, 0, 0],
    top: [0, 1, 0],
    bottom: [0, -1, 0],
    iso_front_left: [-1, 1, -1],
    iso_front_right: [1, 1, -1],
    iso_bottom_left: [-1, -1, -1],
    custom: [1, -0.8, -1]
  };
  var DEFAULT_VIEWS2 = ["front", "left", "iso_front_left", "iso_bottom_left"];
  var COVERAGE_DIRECTIONS = [
    ...Object.values(VIEW_DIRECTIONS).slice(0, 6),
    ...[-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])))
  ];
  var FACES2 = ["north", "east", "south", "west", "up", "down"];
  var sample = (a, b, t) => a.clone().lerp(b, t);
  var round = (value) => +value.toFixed(6);
  var coords = (vector2) => vector2.toArray().map(round);
  var isGroup2 = (node) => node instanceof Group;
  var isVisible = (cube) => {
    for (let node = cube; node && typeof node === "object"; node = node.parent) {
      if (node.visibility === false || node.mesh?.visible === false) return false;
    }
    return true;
  };
  var geometry = (cube) => geometryFor(cube, { pose: "edit" });
  var specGeometry = (spec, parent) => geometryForSpec(spec, parent, { pose: "edit" });
  function anchorIndices(box, anchor) {
    if (!anchor) return null;
    if (anchor.type === "vertex") {
      if (/^v[0-7]$/.test(anchor.id)) return [Number(anchor.id.slice(1))];
    } else {
      const features = anchor.type === "edge" ? box.edges : box.faces;
      const feature = features.find((item) => item.id === anchor.id);
      if (feature) return feature.vertices;
    }
    throw modelError("INVALID_ANCHOR", `\u65B9\u5757 ${box.cube.name} \u4E0A\u6CA1\u6709 ${anchor.type} ${anchor.id}\u3002`);
  }
  function panel2(box, face, preferredCorner, referenceId) {
    const index = face.vertices[0];
    const reference = referenceId && box.faces.find((item) => item.id === referenceId);
    if (reference?.axis === face.axis) return null;
    const variable = [1, 2, 4].filter((bit) => face.vertices.includes(index ^ bit));
    const yBit = reference ? variable.find((bit) => bit !== 1 << reference.axis) : variable.includes(2) ? 2 : variable.reduce((best, bit) => Math.abs(box.vertices[index ^ bit].y - box.vertices[index].y) > Math.abs(box.vertices[index ^ best].y - box.vertices[index].y) ? bit : best);
    const crossBit = variable.find((bit) => bit !== yBit);
    const lowest = box.vertices[index ^ yBit].y < box.vertices[index].y ? index ^ yBit : index;
    const alternate = reference ? !reference.vertices.includes(lowest) : preferredCorner !== void 0 && (preferredCorner ^ lowest) & crossBit;
    const lowerIndex = alternate ? lowest ^ crossBit : lowest;
    const outer = [box.vertices[lowerIndex], box.vertices[lowerIndex ^ yBit]];
    const inner = [box.vertices[lowerIndex ^ crossBit], box.vertices[lowerIndex ^ crossBit ^ yBit]];
    const outerFace = box.faces.find((item) => item !== face && item.vertices.includes(lowerIndex) && item.vertices.includes(lowerIndex ^ yBit));
    const innerFace = box.faces.find((item) => item.axis === outerFace.axis && item !== outerFace);
    return {
      face,
      outer,
      inner,
      outerFace,
      innerFace,
      thickness: outer[0].distanceTo(inner[0]),
      up: outer[1].clone().sub(outer[0]).normalize(),
      into: inner[0].clone().sub(outer[0]).normalize()
    };
  }
  function matchingPanels(a, b, anchors, pinned, args) {
    const derived = [a, b].map((box) => freeEndFace(box, pinned.get(box.id)?.pivot ?? lowerPivotCorner(box)));
    const relevant = [a, b].map((box, i) => {
      const anchor = anchors.get(box.id);
      const selected = anchorIndices(box, anchor);
      if (anchor) return box.faces.filter((face) => selected.every((index) => face.vertices.includes(index)) && (anchor.type !== "face" || face.id === anchor.id));
      if (derived[i] && pinned.has(box.id)) return [derived[i].face];
      return box.faces;
    });
    if (relevant.some((faces) => !faces.length)) return null;
    const relation = inspectBoxPair(a, b, {
      includeNearestEdges: false,
      includeNearestVertices: false,
      includeCoplanar: false,
      maxGap: args.maxGap ?? 8
    });
    const maxGap = args.maxGap ?? 8;
    const contacts = new Map(relation.faceDistances.map((contact) => [`${contact.a}/${contact.b}`, contact]));
    let best;
    for (const first of relevant[0]) {
      for (const second of relevant[1]) {
        if (first.enabled === false || second.enabled === false) continue;
        const contact = contacts.get(`${first.id}/${second.id}`);
        if (!contact || contact.distance > maxGap) continue;
        const [left, right] = [first, second].map((face, i) => {
          const box = i === 0 ? a : b;
          const explicit = anchors.get(box.id);
          const corners2 = anchorIndices(box, explicit);
          return panel2(
            box,
            face,
            explicit?.type === "vertex" ? corners2[0] : derived[i]?.face.id === face.id ? derived[i].lower : void 0,
            args.referenceMap.get(box.id)
          );
        });
        if (!left || !right || left.thickness < EPS3 || right.thickness < EPS3 || left.up.lengthSq() < EPS3 || right.up.lengthSq() < EPS3) continue;
        if (derived[1]?.face.id !== second.id && anchors.get(b.id)?.type !== "vertex" && !args.referenceMap.has(b.id)) {
          const straight = left.outer[0].distanceTo(right.outer[0]) + left.inner[0].distanceTo(right.inner[0]);
          const crossed = left.outer[0].distanceTo(right.inner[0]) + left.inner[0].distanceTo(right.outer[0]);
          if (crossed < straight) {
            [right.outer, right.inner] = [right.inner, right.outer];
            [right.outerFace, right.innerFace] = [right.innerFace, right.outerFace];
            right.into.negate();
          }
        }
        const seams = [0, 0.25, 0.5, 0.75, 1].map((height2) => {
          const start = sample(...left.outer, height2);
          const end = sample(...right.outer, height2);
          const midpoint = sample(start, end, 0.5);
          const length = start.distanceTo(end);
          const supported = length > CONTACT && length <= maxGap && pointBoxDepth(a, midpoint) < -CONTACT && pointBoxDepth(b, midpoint) < -CONTACT;
          return { height: height2, start, end, length, supported };
        });
        const open = seams.filter((item) => item.supported);
        if (!open.length) continue;
        const [firstCenter, secondCenter] = [first.center, second.center];
        const towards = secondCenter.clone().sub(firstCenter).normalize();
        const opposing = first.normal.dot(towards) - second.normal.dot(towards);
        const derivedCount = Number(derived[0]?.face.id === first.id) + Number(derived[1]?.face.id === second.id);
        if (opposing < 0.15 && !derivedCount && !anchors.size) continue;
        const meanGap = open.reduce((sum, item) => sum + item.length, 0) / open.length;
        const height = Math.min(left.outer[0].distanceTo(left.outer[1]), right.outer[0].distanceTo(right.outer[1]));
        const matchedPivots = [a, b].filter((box) => pinned.has(box.id)).length;
        const score = (matchedPivots * 5 + derivedCount) * 2 + opposing + open.length * 0.25 + left.up.dot(right.up) * 0.5 - meanGap / Math.max(0.25, height) - contact.distance / Math.max(maxGap, EPS3);
        if (!best || score > best.score) best = { boxes: [a, b], panels: [left, right], seams, score, relation };
      }
    }
    return best;
  }
  function seamPoint(panels, width, height, depth) {
    const ends = panels.map(({ outer, inner }) => sample(sample(...outer, height), sample(...inner, height), depth));
    return sample(...ends, width);
  }
  function tetrahedron(vertices, indices2) {
    const [origin, ...ends] = indices2.map((index) => vertices[index]);
    const [a, b, c] = ends.map((point) => point.clone().sub(origin));
    const matrix = new THREE.Matrix3().set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z);
    return Math.abs(matrix.determinant()) > EPS3 * EPS3 ? { origin, inverse: matrix.invert() } : null;
  }
  function gapEnvelope(seam, scene) {
    const tetrahedra = [];
    const surfaces = [];
    const targets = [];
    const scratch = new THREE.Vector3();
    const panels = seam.panels;
    const addQuad = (corners2, [a, b, c, d]) => {
      for (const vertices of [[a, b, c], [a, c, d]]) {
        const triangle = new THREE.Triangle(...vertices.map((index) => corners2[index]));
        if (triangle.getArea() > EPS3 * EPS3) surfaces.push(triangle);
      }
    };
    for (let step = 0; step < 4; step++) {
      const corners2 = Array.from({ length: 8 }, (_, i) => seamPoint(
        panels,
        i & 1 ? 1 : 0,
        (step + Number(Boolean(i & 2))) / 4,
        i & 4 ? 1 : 0
      ));
      for (const indices2 of TETRAHEDRA) {
        const tetra = tetrahedron(corners2, indices2);
        if (tetra) tetrahedra.push(tetra);
      }
      for (const quad of SIDE_QUADS) addQuad(corners2, quad);
      if (step === 0) addQuad(corners2, [0, 4, 5, 1]);
      if (step === 3) addQuad(corners2, [2, 3, 7, 6]);
    }
    for (const h of [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2, 5 / 8, 3 / 4, 7 / 8, 1]) {
      for (const w of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
        for (const d of [0, 0.25, 0.5, 0.75, 1]) {
          const point = seamPoint(panels, w, h, d);
          if (seam.boxes.some((box) => pointBoxDepth(box, point) >= -CONTACT)) continue;
          if (scene.some((box) => pointBoxDepth(box, point) >= -CONTACT)) continue;
          targets.push({ point, weight: d === 0 ? 3 : d === 0.25 ? 2 : 1 });
        }
      }
    }
    const inside = (point) => tetrahedra.some(({ origin, inverse: inverse2 }) => {
      const local = scratch.copy(point).sub(origin).applyMatrix3(inverse2);
      return local.x >= -CONTACT && local.y >= -CONTACT && local.z >= -CONTACT && local.x + local.y + local.z <= 1 + CONTACT;
    });
    for (const box of seam.boxes) for (const face of box.faces) addQuad(box.vertices, face.vertices);
    const outsideDistance = (point) => {
      if (inside(point) || seam.boxes.some((box) => pointBoxDepth(box, point) >= -CONTACT)) return 0;
      return Math.sqrt(surfaces.reduce((minimum, triangle) => Math.min(minimum, triangle.closestPointToPoint(point, scratch).distanceToSquared(point)), Infinity));
    };
    return { targets, weight: targets.reduce((total, target) => total + target.weight, 0), outsideDistance };
  }
  function viewDirections2(args) {
    return (args.views ?? DEFAULT_VIEWS2).map((name2) => ({
      name: name2,
      direction: new THREE.Vector3(...name2 === "custom" ? args.customView?.direction ?? VIEW_DIRECTIONS.custom : VIEW_DIRECTIONS[name2]).normalize()
    }));
  }
  function faceAvailable(box, face) {
    return face && face.enabled !== false && box.cube?.faces?.[face.id]?.enabled !== false;
  }
  function rayBox(box, point, direction, maxDistance = Infinity, opaqueFace) {
    let first = -Infinity;
    let last = Infinity;
    let lastFace;
    for (const face of box.faces) {
      const offset = face.normal.dot(face.center) - face.normal.dot(point);
      const facing = face.normal.dot(direction);
      if (Math.abs(facing) < EPS3) {
        if (offset < -CONTACT) return Infinity;
        continue;
      }
      const distance = offset / facing;
      if (facing < 0 && distance > first) first = distance;
      if (facing > 0 && distance < last) [last, lastFace] = [distance, face];
      if (first > last + CONTACT) return Infinity;
    }
    if (opaqueFace) return last > CONTACT && last < maxDistance && opaqueFace(box, lastFace) ? last : Infinity;
    if (first > CONTACT && first < maxDistance) return first;
    if (last > CONTACT && last < maxDistance) return last;
    return Infinity;
  }
  function surfaceProfile(seam, scene, args, gridSize = 5) {
    const panels = seam.panels;
    const thickness = Math.min(...panels.map((panel3) => panel3.thickness));
    const outward = panels[0].outerFace.normal.clone().add(panels[1].outerFace.normal).normalize();
    if (outward.lengthSq() < EPS3) outward.copy(panels[0].outerFace.normal);
    const up = panels[0].up.clone().add(panels[1].up).normalize();
    const triangles = [];
    const quad = (points, direction, role) => {
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) {
        const triangle = new THREE.Triangle(points[a], points[b], points[c]);
        const normal = triangle.getNormal(new THREE.Vector3());
        if (normal.dot(direction) < 0) normal.negate();
        if (normal.dot(direction) > EPS3) triangles.push({ triangle, normal, direction, role });
      }
    };
    const at = (w, h, d = 0) => seamPoint(panels, w, h, d);
    for (let i = 0; i < 4; i++) {
      const h0 = i / 4;
      const h1 = (i + 1) / 4;
      quad([at(0, h0), at(1, h0), at(1, h1), at(0, h1)], outward, "outer_surface");
    }
    if (args.preserveOuterContour !== false) {
      quad([at(0, 1), at(1, 1), at(1, 1, 1), at(0, 1, 1)], up, "upper_contour");
      quad([at(0, 0), at(1, 0), at(1, 0, 1), at(0, 0, 1)], up.clone().negate(), "lower_contour");
    }
    for (const [i, box] of seam.boxes.entries()) {
      const face = panels[i].outerFace;
      if (faceAvailable(box, face)) quad(face.vertices.map((index) => box.vertices[index]), face.normal, "reference_face");
    }
    const context2 = [...seam.boxes, ...scene];
    const views2 = viewDirections2(args);
    const visibilityDirections = COVERAGE_DIRECTIONS.map((direction) => new THREE.Vector3(...direction).normalize());
    const opacityCache = args.opacityCache;
    const opacity = (box, face) => faceAvailable(box, face) ? faceOpacity(box, face, opacityCache) : "hidden";
    const opaqueFace = (box, face) => opacity(box, face) === "opaque";
    const blocked = (point, direction, boxes = context2, limit2 = Infinity) => boxes.some((box) => isVisible(box.cube) && Number.isFinite(rayBox(box, point, direction, limit2, opaqueFace)));
    const affected = (point, normal, boxes = context2) => views2.filter((view) => view.direction.dot(normal) > 0.08 && !blocked(point, view.direction, boxes)).map((view) => view.name);
    const scratch = new THREE.Vector3();
    const signedProtrusion = (point) => {
      let best;
      const hits = /* @__PURE__ */ new Map();
      for (const profile of triangles) {
        const { triangle, normal, direction, role } = profile;
        const distance = (normal.dot(point) - normal.dot(triangle.a)) / normal.dot(direction);
        if (!triangle.containsPoint(scratch.copy(point).addScaledVector(direction, -distance))) continue;
        const key = role === "reference_face" ? profile : role;
        if (!hits.has(key) || distance < hits.get(key).distance) hits.set(key, { distance, normal, direction, role });
      }
      for (const hit of hits.values()) {
        if (hit.distance <= CONTACT || hit.distance <= (best?.distance ?? 0) || blocked(point, hit.direction)) continue;
        best = hit;
      }
      return best;
    };
    const targetSamples = Array.from({ length: gridSize }, (_, i) => (i + 0.5) / gridSize);
    const derivative = 0.25 / gridSize;
    const targets = [];
    for (const h of targetSamples) {
      for (const w of targetSamples) {
        const point = at(w, h);
        const into = at(w, h, 1).sub(point);
        const tangentW = at(w + derivative, h).sub(at(w - derivative, h));
        const tangentH = at(w, h + derivative).sub(at(w, h - derivative));
        const normal = tangentW.cross(tangentH);
        const area = normal.length() * 4;
        if (area < EPS3) continue;
        normal.normalize();
        if (normal.dot(into) > 0) normal.negate();
        if (context2.some((box) => pointBoxDepth(box, point) >= -CONTACT) || blocked(point, normal)) continue;
        targets.push({ point, normal, area, depth: Math.abs(into.dot(normal)) });
      }
    }
    return { thickness, outward, signedProtrusion, blocked, affected, targets, views: views2, visibilityDirections, context: context2, opacity };
  }
  function workParent(cubes, args) {
    if (args.parent) {
      if (args.parent === "root") return "root";
      const parent = resolveNode(args.parent);
      if (!isGroup2(parent)) throw modelError("INVALID_PARENT", "\u8865\u5757\u7236\u8282\u70B9\u5FC5\u987B\u662F\u9AA8\u9ABC\u6216 root\u3002");
      return parent;
    }
    for (let parent = cubes[0].parent; isGroup2(parent); parent = parent.parent) {
      if (cubes.every((cube) => {
        for (let ancestor = cube.parent; isGroup2(ancestor); ancestor = ancestor.parent) if (ancestor === parent) return true;
        return false;
      })) return parent;
    }
    return "root";
  }
  function parentOffset(parent) {
    return Format.bone_rig && isGroup2(parent) && (parent.getTypeBehavior?.("use_absolute_position") ?? true) ? [...parent.origin] : [0, 0, 0];
  }
  function candidateFrames(seam, parent) {
    const worldToParent = parentMatrix(parent, { pose: "edit" }).invert();
    const [a, b] = seam.panels;
    const chord = seamPoint(seam.panels, 1, 0.5, 0.5).sub(seamPoint(seam.panels, 0, 0.5, 0.5));
    const openChord = seam.seams.find((item) => item.supported);
    if (chord.lengthSq() <= EPS3 && openChord) chord.copy(openChord.end).sub(openChord.start);
    const across = chord.transformDirection(worldToParent);
    const blendedUp = a.up.clone().add(b.up).normalize();
    const blendedAcross = a.outerFace.normal.clone().add(b.outerFace.normal).cross(blendedUp).normalize();
    const frames = [];
    const add2 = (label, lateral, height) => {
      const y = height.clone().transformDirection(worldToParent);
      const x = lateral.clone().transformDirection(worldToParent);
      x.addScaledVector(y, -x.dot(y)).normalize();
      if (x.dot(across) < 0) x.negate();
      const z = x.clone().cross(y).normalize();
      if (z.lengthSq() < 0.5 || frames.some((frame) => frame.x.dot(x) > 0.99999 && frame.y.dot(y) > 0.99999)) return;
      const order = Format.euler_order || "ZYX";
      const matrix = new THREE.Matrix4().makeBasis(x, y, z);
      const euler = new THREE.Euler().setFromRotationMatrix(matrix, order);
      const rotation = [euler.x, euler.y, euler.z].map((value) => value * 180 / Math.PI);
      frames.push({ label, x, y, z, rotation, worldToParent });
    };
    if (!Format.rotate_cubes) {
      const unit2 = (axis) => new THREE.Vector3().setComponent(axis, 1);
      return [[0, 1], [2, 1], [1, 0], [1, 2]].map(([side, height]) => {
        const x = unit2(side);
        const y = unit2(height);
        return { label: `axis_aligned_${side}${height}`, x, y, z: x.clone().cross(y), rotation: [0, 0, 0], worldToParent, permute: true };
      });
    }
    add2("bridge", across.clone().transformDirection(worldToParent.clone().invert()), blendedUp);
    add2("bisector", blendedAcross, blendedUp);
    add2("source_a", a.face.normal, a.up);
    add2("source_b", b.face.normal, b.up);
    for (const [index, height] of [0.125, 0.375, 0.625, 0.875].entries()) {
      const lateral = seamPoint(seam.panels, 1, height, 0).sub(seamPoint(seam.panels, 0, height, 0));
      add2(`local_bridge_${index + 1}`, lateral, blendedUp);
    }
    for (const [index, weight] of [0.3, 0.7].entries()) {
      add2(`tilted_bridge_${index + 1}`, openChord.end.clone().sub(openChord.start), sample(a.up, b.up, weight));
    }
    return frames;
  }
  function pieceFor(seam, range, frame, option, parent, args) {
    const { x, y, z, worldToParent } = frame;
    const depthDirection = seam.panels[0].into.clone().add(seam.panels[1].into).transformDirection(worldToParent).dot(z);
    const outerValues = [];
    const innerValues = [];
    const padding = args.allowInternalOverlap === false ? 0 : option.padding;
    const minWidth = range.width[0] - padding;
    const maxWidth = range.width[1] + padding;
    const minHeight = range.height[0] + (range.height[0] === 0 ? option.clip : -padding / 2);
    const maxHeight = range.height[1] + (range.height[1] === 1 ? -option.clip : padding / 2);
    for (const width of [minWidth, (minWidth + maxWidth) / 2, maxWidth]) {
      for (const height of [minHeight, (minHeight + maxHeight) / 2, maxHeight]) {
        for (const [depth, values] of [[0, outerValues], [1, innerValues]]) {
          const point = seamPoint(seam.panels, width, height, depth).applyMatrix4(worldToParent);
          values.push([point.dot(x), point.dot(y), point.dot(z)]);
        }
      }
    }
    const all = [...outerValues, ...innerValues];
    const from = XYZ.map((_, axis) => Math.min(...all.map((point) => point[axis])));
    const to = XYZ.map((_, axis) => Math.max(...all.map((point) => point[axis])));
    const parentToWorld = worldToParent.clone().invert();
    const worldDepth = z.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(parentToWorld)).length();
    const inherited = Math.min(...seam.panels.map((panel3) => panel3.thickness));
    const desired = typeof args.preferredThickness === "number" ? args.preferredThickness : inherited;
    const thickness = desired * option.thickness / worldDepth;
    const outer = outerValues.map((value) => value[2]);
    const edge = depthDirection >= 0 ? Math.min(...outer) : Math.max(...outer);
    const interior = depthDirection >= 0 ? Math.max(...outer) : Math.min(...outer);
    const surface = edge + (interior - edge) * option.inset + Math.sign(depthDirection || 1) * (option.recess * thickness + (option.preferInset ? args.targetInset / worldDepth : 0));
    if (option.fitOuterHeight) {
      const outerHeight = outerValues.map((value) => value[1]);
      from[1] = Math.min(...outerHeight);
      to[1] = Math.max(...outerHeight);
    }
    if (depthDirection >= 0) [from[2], to[2]] = [surface, surface + thickness];
    else [from[2], to[2]] = [surface - thickness, surface];
    if (from.some((value, axis) => to[axis] - value <= CONTACT)) return null;
    const inflate = args.inflate ?? 0;
    const pivot = x.clone().multiplyScalar(from[0]).addScaledVector(y, from[1]).addScaledVector(z, surface);
    const origin = parentOffset(parent).map((value, axis) => value + pivot.getComponent(axis));
    const offsets = [from[0], from[1], surface];
    const spec = {
      name: args.name ?? (args.mode === "decorative" ? "\u8F6C\u89D2\u88C5\u9970" : "\u9576\u5D4C\u8865\u5757"),
      origin,
      from: from.map((value, axis) => origin[axis] + value - offsets[axis] + inflate),
      to: to.map((value, axis) => origin[axis] + value - offsets[axis] - inflate),
      rotation: frame.rotation,
      inflate,
      autouv: 0
    };
    if (frame.permute) {
      const localBounds = new THREE.Box3().setFromPoints([from, to].map(([u, v, w]) => x.clone().multiplyScalar(u).addScaledVector(y, v).addScaledVector(z, w)));
      for (let axis = 0; axis < 3; axis++) {
        const offset = origin[axis] - pivot.getComponent(axis);
        spec.from[axis] = localBounds.min.getComponent(axis) + offset + inflate;
        spec.to[axis] = localBounds.max.getComponent(axis) + offset - inflate;
      }
    }
    if (option.pivotVertex) {
      const index = Number(option.pivotVertex.slice(1));
      const offset = XYZ.map((_, axis) => (index & 1 << axis ? spec.to[axis] : spec.from[axis]) - spec.origin[axis]);
      const world = x.clone().multiplyScalar(offset[0]).addScaledVector(y, offset[1]).addScaledVector(z, offset[2]);
      spec.origin = spec.origin.map((value, axis) => value + world.getComponent(axis));
      spec.from = spec.from.map((value, axis) => value + world.getComponent(axis) - offset[axis]);
      spec.to = spec.to.map((value, axis) => value + world.getComponent(axis) - offset[axis]);
    }
    if (spec.from.some((value, axis) => value >= spec.to[axis]) || ![...origin, ...spec.from, ...spec.to, ...spec.rotation].every(Number.isFinite)) return null;
    const thicknessAxis = frame.permute ? z.toArray().findIndex((value) => Math.abs(value) > 0.5) : 2;
    const piece = { spec, geometry: specGeometry(spec, parent), desired, frame: frame.label, thicknessAxis };
    if (option.offset !== void 0) {
      const normal = option.normal;
      const center = seamPoint(seam.panels, (range.width[0] + range.width[1]) / 2, (range.height[0] + range.height[1]) / 2, 0);
      const faceOffset = (box) => box.center.clone().sub(center).dot(normal) + Math.abs(box.axes[thicknessAxis].dot(normal)) * box.dimensions.getComponent(thicknessAxis) / 2;
      const delta = normal.clone().multiplyScalar(option.offset - faceOffset(piece.geometry)).applyMatrix3(new THREE.Matrix3().setFromMatrix4(worldToParent));
      for (const key of ["origin", "from", "to"]) spec[key] = spec[key].map((value, i) => value + delta.getComponent(i));
      piece.geometry = specGeometry(spec, parent);
      piece.actualOffset = faceOffset(piece.geometry);
      piece.requestedOffset = option.offset;
    }
    return piece;
  }
  function sampledPoints(box) {
    const samples = [];
    const base = box.vertices[0];
    const basis = [1, 2, 4].map((index) => box.vertices[index].clone().sub(base));
    for (const x of [0, 0.25, 0.5, 0.75, 1]) {
      for (const y of [0, 0.25, 0.5, 0.75, 1]) {
        for (const z of [0, 0.5, 1]) {
          if (x === 0 || x === 1 || y === 0 || y === 1 || z === 0 || z === 1) {
            samples.push(base.clone().addScaledVector(basis[0], x).addScaledVector(basis[1], y).addScaledVector(basis[2], z));
          }
        }
      }
    }
    return samples;
  }
  function predictedUvError(piece, sources, args) {
    if (args.uvMode === "none") return 0;
    const box = piece.geometry;
    const lateral = box.faces.find((face) => face.axis === piece.thicknessAxis);
    if (!lateral) return 0;
    const sizes = (owner, face) => face.vertices.slice(1, 3).map((_, index) => owner.localVertices[face.vertices[index]].distanceTo(owner.localVertices[face.vertices[index + 1]])).sort((a, b) => a - b);
    const target = sizes(box, lateral);
    let matching;
    for (const source of sources) {
      for (const face of source.faces) {
        const native = source.cube.faces?.[face.id];
        const uv = native?.uv;
        if (native?.texture === null || uv?.length !== 4 || source.cube.box_uv) continue;
        const texture = native.getTexture?.();
        const scaleX = texture?.width / texture?.getUVWidth?.() || 1;
        const scaleY = texture?.height / (texture?.frameCount || 1) / texture?.getUVHeight?.() || 1;
        const pixels = [Math.abs(uv[2] - uv[0]) * scaleX, Math.abs(uv[3] - uv[1]) * scaleY].sort((a, b) => a - b);
        const dimensions = sizes(source, face);
        if ([...pixels, ...dimensions].some((value) => value <= EPS3)) continue;
        const alignment = Math.abs(face.normal.dot(lateral.normal));
        if (!matching || alignment > matching.alignment) matching = { pixels, dimensions, alignment };
      }
    }
    if (!matching) return 0;
    return target.reduce((sum, size, i) => {
      const expected = matching.pixels[i] * size / matching.dimensions[i];
      const actual = args.uvMode === "share" ? matching.pixels[i] : Math.max(1, Math.round(expected));
      return sum + Math.abs(actual - expected) / Math.max(1, expected);
    }, 0) / target.length;
  }
  function faceIntersection(source, face, box) {
    let polygon = face.vertices.map((index) => source.vertices[index]);
    for (const plane of box.faces) {
      if (polygon.length < 3) return [];
      const offset = plane.normal.dot(plane.center) + CONTACT;
      const clipped = [];
      for (const [i, point] of polygon.entries()) {
        const next = polygon[(i + 1) % polygon.length];
        const depth = offset - plane.normal.dot(point);
        const nextDepth = offset - plane.normal.dot(next);
        if (depth >= 0) clipped.push(point);
        if (depth >= 0 !== nextDepth >= 0) clipped.push(sample(point, next, depth / (depth - nextDepth)));
      }
      polygon = clipped;
    }
    return polygon;
  }
  function measureContact(piece, source, seam, profile, sat) {
    const role = seam.boxes.includes(source) ? "seam_source" : "neighbor";
    const evidence = {
      cubeId: source.id,
      name: source.cube?.name,
      role,
      penetrationDepth: sat.penetrationDepth,
      axis: sat.axis && coords(sat.axis)
    };
    let visibleOcclusion = 0;
    let coplanar = 0;
    if (!sat.hasVolume) return { ...evidence, visibleOcclusion, coplanar };
    const others = profile.context.filter((box) => box !== source);
    for (const face of source.faces) {
      if (profile.opacity(source, face) === "hidden" || face.area < EPS3) continue;
      const polygon = faceIntersection(source, face, piece.geometry);
      if (polygon.length < 3) continue;
      const coincident = piece.geometry.faces.some((candidate) => candidate.normal.dot(face.normal) > 0.99999 && Math.abs(candidate.normal.dot(candidate.center) - candidate.normal.dot(face.center)) < CONTACT * 4);
      if (role === "seam_source" && !coincident) continue;
      const center = polygon.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(polygon.length);
      const viewed = [...profile.visibilityDirections.filter((direction) => face.normal.dot(direction) > 0.1), face.normal];
      for (const [i, point] of polygon.entries()) {
        const next = polygon[(i + 1) % polygon.length];
        const area = new THREE.Triangle(point, next, center).getArea();
        if (area < EPS3) continue;
        const witness = point.clone().add(next).add(center).divideScalar(3);
        const visible = viewed.some((direction) => !profile.blocked(witness, direction, others));
        if (!visible) continue;
        if (coincident) coplanar += area;
        else if (pointBoxDepth(piece.geometry, witness) > CONTACT && Number.isFinite(rayBox(piece.geometry, witness, face.normal))) {
          visibleOcclusion += area;
        }
      }
    }
    return { ...evidence, visibleOcclusion, coplanar };
  }
  function measurePiece(piece, seam, envelope, profile, args) {
    const box = piece.geometry;
    const contributors = profile.context.filter((source) => boundsDistance(box.bounds, source.bounds) <= CONTACT);
    const collisions = contributors.map((source) => ({ source, sat: separatingAxes(box, source, CONTACT) })).filter(({ sat }) => sat.intersects);
    const mounted = collisions.map((item) => item.source.id);
    const overlaps2 = collisions.filter((item) => item.sat.hasVolume);
    const contactEvidence = collisions.map(({ source, sat }) => measureContact(piece, source, seam, profile, sat));
    const neighbors = contactEvidence.filter((item) => item.role === "neighbor");
    const foreignDepth = Math.max(0, ...neighbors.map((item) => item.penetrationDepth));
    const points = sampledPoints(box);
    const legacy = args.surfaceMode === "geometric_envelope";
    let maximum = 0;
    let peak;
    let peakKind;
    let peakNormal;
    let internal = 0;
    let hidden = 0;
    for (const point of points) {
      if (seam.boxes.some((source) => pointBoxDepth(source, point) > CONTACT)) {
        internal++;
        continue;
      }
      if (profile.context.some((source) => pointBoxDepth(source, point) > CONTACT)) hidden++;
      const witness = legacy ? { distance: envelope.outsideDistance(point), role: "geometric_envelope" } : profile.signedProtrusion(point);
      if ((witness?.distance ?? 0) > maximum) {
        maximum = witness.distance;
        peak = point;
        peakKind = witness.role;
        peakNormal = witness.normal ?? point.clone().sub(box.center).normalize();
      }
    }
    const targetNormal = seam.panels[0].into.clone().add(seam.panels[1].into).normalize();
    const contour = 1 - Math.abs(box.axes[piece.thicknessAxis].dot(targetNormal));
    const limiter = Format.cube_size_limiter;
    const legalSize = !limiter?.test || globalThis.settings?.deactivate_size_limit?.value || !limiter.test({ ...piece.spec, stretch: [1, 1, 1] }, { from: piece.spec.from, to: piece.spec.to });
    const thickness = box.dimensions.getComponent(piece.thicknessAxis);
    return {
      ...piece,
      mounted,
      contactEvidence,
      hasOverlap: overlaps2.length > 0,
      foreignDepth,
      maximum,
      peak,
      peakKind,
      peakNormal,
      internal: internal / points.length,
      hidden: hidden / points.length,
      visibleOverlap: neighbors.reduce((total, item) => total + item.visibleOcclusion, 0),
      zFighting: contactEvidence.reduce((total, item) => total + item.coplanar, 0),
      thicknessError: Math.abs(thickness - piece.desired) / Math.max(piece.desired, CONTACT),
      contour,
      uvDensityError: predictedUvError(piece, seam.boxes, args),
      sampleCount: points.length,
      legalSize
    };
  }
  function fittingLimits(args) {
    const { intent } = args;
    if (args.offsetRange && (!intent || args.offsetRange[0] > args.offsetRange[1])) {
      throw modelError("INCOMPATIBLE_CONSTRAINTS", "offsetRange \u9700\u914D\u5408 intent\uFF0C\u5E76\u6309\u6700\u5C0F\u3001\u6700\u5927\u5E45\u5EA6\u6392\u5217\u3002");
    }
    const offsetRange = args.offsetRange ?? (intent === "raised_pleat" ? [5e-3, 0.015] : [0.01, 0.05]);
    const preserveOuterContour = args.preserveOuterContour ?? args.preserveOuterSurface !== false;
    const explicitMaximums = [args.maxProtrusion, args.maxExternalProtrusion].filter((value) => value !== void 0);
    const maxExternalProtrusion = explicitMaximums.length ? Math.min(...explicitMaximums) : preserveOuterContour ? 0.02 : 0.25;
    return {
      ...intent && { intent, offsetRange },
      maxGap: args.maxGap ?? 8,
      surfaceMode: args.surfaceMode ?? "visible_envelope",
      scoringMode: args.scoringMode ?? "ysm_artistic",
      preserveOuterContour,
      preferInset: args.preferInset !== false,
      targetInset: args.targetInset ?? 5e-3,
      maxExternalProtrusion,
      maxProtrusion: maxExternalProtrusion,
      minGapCoverage: args.minGapCoverage ?? (args.mode === "lining" ? 0.55 : 0.82),
      maxNeighborPenetration: args.maxNeighborPenetration ?? null,
      allowVisibleOverlap: args.allowVisibleOverlap === true,
      maxCubeCount: args.maxCubeCount ?? 3,
      allowInternalOverlap: args.allowInternalOverlap !== false,
      allowSourceResize: args.allowSourceResize === true,
      allowAsymmetricTrim: args.allowAsymmetricTrim !== false,
      maxTrim: args.maxTrim ?? 1.5,
      syncTrims: args.syncTrims !== false
    };
  }
  function measureGap(parts, profile, limits) {
    const startOffset = Math.max(0.025, limits.maxExternalProtrusion + CONTACT);
    let totalArea = 0;
    let visibleGapArea = 0;
    let insetError = 0;
    let maxInset = 0;
    const misses = [];
    for (const target of profile.targets) {
      const { point, normal, depth, area } = target;
      const origin = point.clone().addScaledVector(normal, startOffset);
      const inward = normal.clone().negate();
      const rayLength = startOffset + Math.max(depth, profile.thickness) + CONTACT;
      const distance = Math.min(...parts.map((part) => rayBox(part.geometry, origin, inward, rayLength)));
      totalArea += area;
      if (!Number.isFinite(distance)) {
        visibleGapArea += area;
        misses.push(target);
      } else {
        const inset = distance - startOffset;
        maxInset = Math.max(maxInset, inset);
        if (limits.preferInset) insetError += area * Math.abs(inset - limits.targetInset);
      }
    }
    return { totalArea, visibleGapArea, maxInset, insetError: insetError / Math.max(totalArea * profile.thickness, CONTACT), misses };
  }
  function evaluateCombination(parts, seam, envelope, profile, anchors, trims, args, strategy) {
    const limits = args.limits;
    const { maxProtrusion, minGapCoverage } = limits;
    const weights = { ...WEIGHTS, ...SCORE_MODES[limits.scoringMode], ...args.weights };
    const sum = (key) => parts.reduce((result, part) => result + part[key], 0);
    const blocker = [];
    const covered = envelope.targets.reduce((total, target) => total + (parts.some((piece) => pointBoxDepth(piece.geometry, target.point) >= -CONTACT) ? target.weight : 0), 0);
    const volumeCoverage = envelope.weight ? covered / envelope.weight : 0;
    const visibleGap = measureGap(parts, profile, limits);
    const visibleGapRatio = visibleGap.totalArea ? visibleGap.visibleGapArea / visibleGap.totalArea : 0;
    const usesVisibleCoverage = limits.surfaceMode === "visible_envelope" && visibleGap.totalArea > CONTACT;
    const gapCoverage = usesVisibleCoverage ? 1 - visibleGapRatio : volumeCoverage;
    const extrema = parts.reduce((best, part) => part.maximum > best.maximum ? part : best);
    const chain = parts.slice(1).map((part, i) => separatingAxes(parts[i].geometry, part.geometry, CONTACT));
    const connected = parts.some((part) => part.mounted.includes(seam.boxes[0].id)) && parts.some((part) => part.mounted.includes(seam.boxes[1].id)) && chain.every((sat) => sat.intersects);
    const anchorMisses = [];
    for (const box of seam.boxes) {
      const anchor = anchors.get(box.id);
      if (!anchor) continue;
      const points = anchorIndices(box, anchor).map((index) => box.vertices[index]);
      if (anchor.type === "edge") points.push(sample(...points, 0.5));
      if (anchor.type === "face") {
        const center = box.faces.find((face) => face.id === anchor.id).center;
        points.push(center, ...points.map((point) => sample(point, center, 0.5)));
      }
      if (!points.some((point) => parts.some((part) => pointBoxDepth(part.geometry, point) >= -Math.max(CONTACT, maxProtrusion)))) {
        anchorMisses.push(`${box.id}/${anchor.id}`);
      }
    }
    if (gapCoverage + EPS3 < minGapCoverage) blocker.push(usesVisibleCoverage ? "VISIBLE_GAP_LIMIT" : "INSUFFICIENT_GAP_COVERAGE");
    if (extrema.maximum > maxProtrusion + CONTACT) blocker.push("PROTRUSION_LIMIT");
    if (args.intent && parts.some((part) => !(Math.abs(part.actualOffset - part.requestedOffset) <= EPS3))) blocker.push("OFFSET_MISMATCH");
    if (!connected) blocker.push("NO_CONTINUOUS_CONTACT");
    if (anchorMisses.length) blocker.push("ANCHOR_NOT_COVERED");
    if (!limits.allowInternalOverlap && (parts.some((part) => part.hasOverlap) || chain.some((sat) => sat.hasVolume))) blocker.push("OVERLAP_NOT_ALLOWED");
    const visibleOverlap = sum("visibleOverlap");
    const neighborLimit = limits.maxNeighborPenetration ?? (limits.surfaceMode === "geometric_envelope" ? 0.02 : Infinity);
    if (parts.some((part) => part.foreignDepth > neighborLimit + CONTACT) || !limits.allowVisibleOverlap && visibleOverlap > CONTACT) {
      blocker.push("NEARBY_GEOMETRY_COLLISION");
    }
    if (parts.some((part) => !part.legalSize)) blocker.push("CUBE_SIZE_LIMIT");
    const averages = (key) => sum(key) / parts.length;
    const internalOverlap = averages("internal");
    const scoreBreakdown = {
      coverage: weights.coverage * (1 - gapCoverage),
      volumetricCoverage: Number(usesVisibleCoverage) * (1 - volumeCoverage),
      protrusion: weights.protrusion * extrema.maximum / Math.max(0.1, maxProtrusion),
      visibleGap: weights.visibleGap * visibleGapRatio,
      overlap: weights.overlap * internalOverlap,
      cubeCount: weights.cubeCount * parts.length,
      thickness: weights.thickness * averages("thicknessError"),
      contour: weights.contour * averages("contour"),
      uvDensity: weights.uvDensity * averages("uvDensityError"),
      occlusion: weights.occlusion * visibleOverlap / Math.max(visibleGap.totalArea, profile.thickness, CONTACT),
      zFighting: weights.zFighting * sum("zFighting") / Math.max(visibleGap.totalArea, profile.thickness, CONTACT),
      inset: weights.inset * visibleGap.insetError,
      sourceResize: weights.sourceResize * trims.filter((trim) => !trim.accessoryFor).reduce((total, trim) => total + trim.amount, 0),
      contact: Number(!connected) * 2 + anchorMisses.length
    };
    const score = Object.values(scoreBreakdown).reduce((total, value) => total + value, 0);
    return {
      parts,
      trims,
      seam,
      strategy,
      score,
      scoreBreakdown,
      blocker,
      gapCoverage,
      volumeCoverage,
      visibleGap,
      visibleOverlap,
      maxProtrusion: extrema.maximum,
      peak: extrema.peak,
      peakKind: extrema.peakKind,
      peakNormal: extrema.peakNormal,
      profile,
      envelope,
      internalOverlap,
      hidden: averages("hidden"),
      connected,
      anchorMisses,
      targetSamples: envelope.targets.length,
      surfaceSamples: sum("sampleCount")
    };
  }
  function shorten(box, axis, fixedIndex, worldAmount) {
    const cube = box.cube;
    if (cube.locked || (cube.stretch?.[axis] ?? 1) !== 1) return null;
    const fixedTo = Boolean(fixedIndex & 1 << axis);
    const from = [...cube.from];
    const to = [...cube.to];
    const scale = box.matrix.elements.slice(axis * 4, axis * 4 + 3);
    const worldScale = Math.hypot(...scale);
    const length = Math.abs(to[axis] - from[axis]);
    const amount = worldAmount / worldScale;
    if (!Number.isFinite(amount) || amount < CONTACT || amount >= length - CONTACT) return null;
    const sign = Math.sign(to[axis] - from[axis]);
    if (fixedTo) from[axis] += sign * amount;
    else to[axis] -= sign * amount;
    const spec = { ...cube, from, to, origin: [...cube.origin], rotation: [...cube.rotation] };
    const replacement = { ...specGeometry(spec, cube.parent), id: box.id, cube };
    const start = uninflatedWorldVertices(box)[fixedIndex];
    const finish2 = uninflatedWorldVertices(replacement)[fixedIndex];
    if (start.distanceTo(finish2) > CONTACT || box.worldPivot.distanceTo(replacement.worldPivot) > CONTACT) return null;
    let plan;
    try {
      plan = modelingPreparers.resize_from_anchor({
        source: box.id,
        axis: `local_${XYZ[axis]}`,
        amount: -amount,
        anchor: { type: "side", side: fixedTo ? "to" : "from" },
        preserveUVScale: !cube.box_uv || Format.optional_box_uv
      });
    } catch (error) {
      if (["CUBE_SIZE_LIMIT", "UV_OUT_OF_BOUNDS", "GEOMETRY_MISMATCH"].includes(error.code)) return null;
      throw error;
    }
    return {
      box: replacement,
      cube,
      spec,
      amount: worldAmount,
      localAmount: amount,
      axis,
      fixedVertex: `v${fixedIndex}`,
      fixedPosition: coords(start),
      plan
    };
  }
  function attachedTrims(box, end, scene) {
    const axis = end.widthAxis;
    const pivot = box.worldPivot;
    const fromTo = uninflatedWorldVertices(box);
    const low = Math.min(...fromTo.map((point) => point.dot(box.axes[axis])));
    const high = Math.max(...fromTo.map((point) => point.dot(box.axes[axis])));
    const section = [0, 1, 2].filter((index) => index !== axis);
    return scene.flatMap((peer) => {
      if (peer.cube.parent !== box.cube.parent || peer.worldPivot.distanceTo(pivot) > 2e-3 || Math.abs(peer.axes[axis].dot(box.axes[axis])) < 0.9999 || boundsDistance(box.bounds, peer.bounds) > 0.03) return [];
      const narrow = section.some((index) => peer.dimensions.getComponent(index) < box.dimensions.getComponent(index) * 0.45);
      const compact = section.every((index) => peer.dimensions.getComponent(index) <= box.dimensions.getComponent(index) * 1.2);
      if (!narrow || !compact) return [];
      const verts = uninflatedWorldVertices(peer);
      const along = verts.map((point) => point.dot(box.axes[axis]));
      const tolerance = Math.max(0.015, (high - low) * 0.025);
      if (Math.abs(Math.min(...along) - low) > tolerance || Math.abs(Math.max(...along) - high) > tolerance) return [];
      const anchor = end.face.normal.dot(verts[1 << axis].clone().sub(verts[0])) > 0 ? 0 : 1 << axis;
      return [{ peer, axis, anchor }];
    });
  }
  function trimVariations(seam, anchors, pinned, scene, args) {
    const limits = args.limits;
    const offered = args.trimAmounts ? [] : [{ seam, trims: [], scene }];
    if (!limits.allowSourceResize) return offered;
    const ends = seam.boxes.map((box, i) => {
      const pivot = pinned.get(box.id)?.pivot ?? lowerPivotCorner(box);
      const end = freeEndFace(box, pivot);
      const anchor = anchors.get(box.id);
      if (!end || end.face.id !== seam.panels[i].face.id || anchor && anchorIndices(box, anchor).some((index) => end.face.vertices.includes(index))) return null;
      return { pivot, end, attachments: limits.syncTrims ? attachedTrims(box, end, scene) : [] };
    });
    const common = Math.min(limits.maxTrim, ...seam.boxes.map((box, i) => ends[i] ? box.dimensions.getComponent(ends[i].end.widthAxis) * 0.45 : limits.maxTrim));
    const symmetric = [0.08, 0.15, 0.3, 0.5, 0.75, 1].map((t) => [t, t]);
    const asymmetric = [
      [0.15, 0],
      [0, 0.15],
      [0.38, 0],
      [0, 0.38],
      [0.75, 0],
      [0, 0.75],
      [0.15, 0.5],
      [0.5, 0.15],
      [0.3, 0.7],
      [0.7, 0.3]
    ];
    const fractions = limits.allowAsymmetricTrim ? [...symmetric, ...asymmetric] : symmetric;
    if (args.authorSeed?.trimFractions && (limits.allowAsymmetricTrim || args.authorSeed.trimFractions[0] === args.authorSeed.trimFractions[1])) {
      fractions.push(args.authorSeed.trimFractions);
    }
    const amounts = args.trimAmounts ? [args.trimAmounts] : fractions.map((pair) => pair.map((t) => common * t));
    const prepared2 = /* @__PURE__ */ new Map();
    for (const pair of amounts) {
      const trims = [];
      let valid = true;
      for (const [i, amount] of pair.entries()) {
        if (amount === 0) continue;
        const key = `${i}/${amount}`;
        if (!prepared2.has(key)) {
          const item = ends[i];
          const box = seam.boxes[i];
          const primary = item && shorten(box, item.end.widthAxis, item.pivot.index, amount);
          const linked = primary ? item.attachments.map(({ peer, axis, anchor }) => {
            const trim = shorten(peer, axis, anchor, amount);
            return trim && { ...trim, accessoryFor: box.id };
          }) : [];
          prepared2.set(key, primary && linked.every(Boolean) ? [primary, ...linked] : null);
        }
        const plans = prepared2.get(key);
        if (!plans || plans.some((plan) => trims.some((trim) => trim.cube === plan.cube))) {
          valid = false;
          break;
        }
        trims.push(...plans);
      }
      if (!valid) continue;
      const replace = (box) => trims.find((trim) => trim.cube === box.cube)?.box ?? box;
      const current = trims.length ? matchingPanels(...seam.boxes.map(replace), anchors, pinned, args) : seam;
      if (current) offered.push({ seam: current, trims, scene: scene.map(replace) });
    }
    return offered;
  }
  function findSeam(boxes, anchors, pinned, args) {
    let best;
    for (let first = 0; first < boxes.length; first++) {
      for (let second = first + 1; second < boxes.length; second++) {
        const pair = [boxes[first], boxes[second]];
        if ([...anchors.keys(), ...args.referenceMap.keys()].some((id) => !pair.some((box) => box.id === id))) continue;
        if (sharedLowerCorners(...pair).length && !anchors.size) continue;
        if (boundsDistance(pair[0].bounds, pair[1].bounds) > (args.maxGap ?? 8)) continue;
        const seam = matchingPanels(...pair, anchors, pinned, args);
        if (seam && (!best || seam.score > best.score)) best = seam;
      }
    }
    return best;
  }
  function manualFrame(rotation, parent, label, base) {
    const order = Format.euler_order || "ZYX";
    const relative = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation.map((value) => value * Math.PI / 180), order));
    const basis = base ? new THREE.Matrix4().makeBasis(base.x, base.y, base.z).multiply(relative) : relative;
    const axes = [0, 1, 2].map((index) => new THREE.Vector3().setFromMatrixColumn(basis, index));
    const euler = new THREE.Euler().setFromRotationMatrix(basis, order);
    return {
      label,
      x: axes[0],
      y: axes[1],
      z: axes[2],
      rotation: base ? [euler.x, euler.y, euler.z].map((value) => value * 180 / Math.PI) : rotation,
      worldToParent: parentMatrix(parent, { pose: "edit" }).invert()
    };
  }
  function constraintLoss(proposal, limits) {
    const collision = proposal.blocker.includes("NEARBY_GEOMETRY_COLLISION") ? proposal.visibleOverlap / Math.max(proposal.visibleGap.totalArea, proposal.profile.thickness, CONTACT) + Math.max(0, ...proposal.parts.map((part) => part.foreignDepth - (limits.maxNeighborPenetration ?? Infinity))) : 0;
    return proposal.score + 120 * Math.max(0, proposal.maxProtrusion - limits.maxExternalProtrusion) + 80 * collision + 100 * Math.max(0, limits.minGapCoverage - proposal.gapCoverage) + proposal.blocker.filter((blocker) => ![
      "PROTRUSION_LIMIT",
      "NEARBY_GEOMETRY_COLLISION",
      "VISIBLE_GAP_LIMIT",
      "INSUFFICIENT_GAP_COVERAGE"
    ].includes(blocker)).length * 40;
  }
  function refineProposal(seed, anchors, parent, args) {
    const { seam, profile, envelope } = seed;
    let solution = seed;
    const evaluated = [];
    for (const step of [0.18, 0.12, 0.08, 0.05, 0.03, 0.016, 7e-3]) {
      const variants = [];
      for (const [index, part] of solution.parts.entries()) {
        for (const axis of [0, 1, 2]) {
          const axisScale = Math.hypot(...part.geometry.matrix.elements.slice(axis * 4, axis * 4 + 3));
          const width = part.spec.to[axis] - part.spec.from[axis];
          const delta = Math.min(width * 0.25, step * Math.max(0.3, profile.thickness) / axisScale);
          for (const side of ["from", "to"]) {
            for (const sign of [1, -1]) {
              const spec = { ...part.spec, [side]: [...part.spec[side]] };
              spec[side][axis] += sign * (side === "from" ? 1 : -1) * delta;
              const geometry2 = specGeometry(spec, parent);
              if (geometry2.rank !== 3 || geometry2.dimensions.getComponent(axis) <= CONTACT) continue;
              const replacement = measurePiece({ ...part, spec, geometry: geometry2 }, seam, envelope, profile, args);
              const parts = solution.parts.map((item, i) => i === index ? replacement : item);
              variants.push(evaluateCombination(parts, seam, envelope, profile, anchors, solution.trims, args, solution.strategy));
            }
          }
        }
      }
      const best = variants.reduce((current, next) => constraintLoss(next, args.limits) < constraintLoss(current, args.limits) ? next : current, solution);
      if (best !== solution) evaluated.push(best);
      solution = best;
    }
    return evaluated;
  }
  function search2(seam, anchorMap, pinned, parent, scene, args) {
    const { maxCubeCount, allowInternalOverlap, preferInset, surfaceMode } = args.limits;
    const measured = [];
    const variations = trimVariations(seam, anchorMap, pinned, scene, args);
    const full = [0, 1];
    const course = (width, height) => ({ width, height });
    const twoColumns = [course([0, 0.5], full), course([0.5, 1], full)];
    const twoRows = [course(full, [0, 0.5]), course(full, [0.5, 1])];
    const details = [
      [course([0, 0.75], full), course([0.75, 1], full)],
      [course(full, [0, 0.25]), course(full, [0.25, 1])]
    ];
    const threeCourses = [
      PARTITIONS[3].map((width) => course(width, full)),
      PARTITIONS[3].map((height) => course(full, height)),
      [course([0, 0.5], [0, 0.5]), course([0.5, 1], [0, 0.5]), course(full, [0.5, 1])],
      [course(full, [0, 0.5]), course([0, 0.5], [0.5, 1]), course([0.5, 1], [0.5, 1])]
    ];
    for (const { seam: current, trims, scene: localScene } of variations) {
      const envelope = gapEnvelope(current, localScene);
      if (!envelope.targets.length) continue;
      const profile = surfaceProfile(current, localScene, args);
      const frames = args.candidateRotation ? [manualFrame(args.candidateRotation, parent, "manual_rotation")] : candidateFrames(current, parent);
      if (!frames.length) continue;
      const author = args.authorSeed;
      const authorFrame = author && Format.rotate_cubes && !args.candidateRotation ? manualFrame(author.relativeRotation, parent, "author_demonstration", frames.find((frame) => frame.label === "bisector") ?? frames[0]) : null;
      const options = [
        { padding: 6e-3, clip: 0, thickness: 1, inset: 0, recess: 0 },
        { padding: 0.025, clip: 0, thickness: 1.15, inset: 0.55, recess: 0, preferInset },
        { padding: 0.025, clip: 0, thickness: 1.08, inset: 1, recess: 0, preferInset },
        { padding: 0.045, clip: 0.025, thickness: 0.85, inset: 0.65, recess: 0.04, fitOuterHeight: true, preferInset },
        { padding: 0.02, clip: 0.05, thickness: 1.05, inset: 1, recess: 0, fitOuterHeight: true, preferInset }
      ];
      if (args.mode === "lining") options.splice(
        0,
        options.length,
        { padding: 0.05, clip: 0, thickness: 0.85, inset: 0.35, recess: 0.16, preferInset },
        { padding: 0.05, clip: 0.02, thickness: 0.85, inset: 0.65, recess: 0.12, preferInset }
      );
      if (args.mode === "decorative") options.splice(
        0,
        options.length,
        { padding: 0.025, clip: 0, thickness: 1.1, inset: 0.12, recess: -0.075 },
        { padding: 0.04, clip: 0, thickness: 1, inset: 0.35, recess: -0.04 },
        options[1]
      );
      for (const scope of [0.3, 0.45, 0.68, 0.85]) if (preferInset && surfaceMode === "visible_envelope" && !["lining", "decorative"].includes(args.mode)) {
        options.push({ padding: 0.035, clip: 0.065, thickness: scope, inset: 1, recess: -0.015, fitOuterHeight: true, preferInset });
      }
      if (args.intent) {
        const [min, max] = args.offsetRange;
        const count = min === max ? 1 : Math.max(3, args.candidateCount ?? 3);
        const sign = args.intent === "raised_pleat" ? 1 : -1;
        const bases = [options[0], { ...options[0], thickness: 0.75, fitOuterHeight: true }, ...options.slice(1).filter((option) => option.clip > 0)];
        options.length = 0;
        for (let i = 0; i < count; i++) {
          const offset = sign * (count === 1 ? min : min + (max - min) * i / (count - 1));
          for (const base of bases) options.push({ ...base, normal: profile.outward, offset });
        }
      }
      const cached = /* @__PURE__ */ new Map();
      const evaluate = (strategy, placements, option) => {
        const parts = [];
        for (const { width, height, frame } of placements) {
          const key = JSON.stringify([width, height, frame.label, option]);
          if (!cached.has(key)) {
            const piece = pieceFor(current, { width, height }, frame, option, parent, args);
            cached.set(key, piece && measurePiece(piece, current, envelope, profile, args));
          }
          const part = cached.get(key);
          if (!part) return;
          parts.push(part);
        }
        measured.push(evaluateCombination(parts, current, envelope, profile, anchorMap, trims, args, strategy));
      };
      const whole = (frame) => [{ width: full, height: full, frame }];
      const fitPatch = ({ width, height }) => {
        const w = (width[0] + width[1]) / 2;
        const h = (height[0] + height[1]) / 2;
        const transform = frames[0].worldToParent;
        const across = seamPoint(current.panels, width[1], h, 0).sub(seamPoint(current.panels, width[0], h, 0)).transformDirection(transform);
        const rise = seamPoint(current.panels, w, height[1], 0).sub(seamPoint(current.panels, w, height[0], 0)).transformDirection(transform);
        across.addScaledVector(rise, -across.dot(rise)).normalize();
        const normal = across.clone().cross(rise).normalize();
        if (normal.lengthSq() < 0.5) return frames[0];
        const order = Format.euler_order || "ZYX";
        const euler = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, rise, normal), order);
        return {
          label: `surface_patch_${w}_${h}`,
          x: across,
          y: rise,
          z: normal,
          rotation: [euler.x, euler.y, euler.z].map((value) => value * 180 / Math.PI),
          worldToParent: transform
        };
      };
      const localPlacements = (courses) => courses.map((range) => ({ ...range, frame: fitPatch(range) }));
      if (args.mode !== "double") {
        for (const frame of frames) {
          for (const [index, option] of options.entries()) {
            const strategy = !args.intent && index > 0 && surfaceMode === "visible_envelope" && !args.candidateRotation ? "inset" : frame.label;
            evaluate(strategy, whole(frame), option);
          }
        }
        if (authorFrame) evaluate("author_demonstration", whole(authorFrame), {
          ...options[0],
          thickness: author.thicknessScale,
          inset: author.insetScale,
          pivotVertex: author.pivotVertex,
          preferInset
        });
      }
      if (maxCubeCount < 2 || ["single", "lining", "decorative"].includes(args.mode)) continue;
      const canFitPatches = surfaceMode === "visible_envelope" && Format.rotate_cubes && !args.candidateRotation;
      const left = frames.find((frame) => frame.label === "source_a") ?? frames[0];
      const right = frames.find((frame) => frame.label === "source_b") ?? frames[0];
      const bisector = frames.find((frame) => frame.label === "bisector") ?? frames[0];
      const middle = frames.filter((frame) => ["bridge", "bisector", "local_bridge_2", "local_bridge_3"].includes(frame.label));
      const assign = (courses, frames2) => courses.map((range, i) => ({ ...range, frame: frames2[i] }));
      const folds = [[left, right], [right, left], [bisector, bisector], ...middle.map((frame) => [frame, frame])];
      const detail = [[bisector, right], [left, bisector], [bisector, bisector]];
      const localPairs = canFitPatches ? [localPlacements(twoColumns), localPlacements(twoRows)] : [];
      const localDetails = canFitPatches ? details.map(localPlacements) : [];
      const localTriples = canFitPatches && maxCubeCount === 3 && args.mode !== "double" ? threeCourses.map(localPlacements) : [];
      for (const option of options) {
        for (const pair of localPairs) evaluate("double_fold", pair, option);
        for (const frames2 of folds) {
          evaluate("double_fold", assign(twoColumns, frames2), option);
          if (surfaceMode === "visible_envelope") evaluate("double_fold", assign(twoRows, frames2), option);
        }
        if (!allowInternalOverlap) continue;
        for (const pair of localDetails) evaluate("main_and_detail", pair, option);
        for (const frames2 of detail) {
          for (const courses of details) evaluate("main_and_detail", assign(courses, frames2), option);
        }
        if (maxCubeCount === 3 && args.mode !== "double") {
          for (const triple of localTriples) evaluate("three_section", triple, option);
          for (const frame of [bisector, ...middle]) {
            for (const courses of threeCourses.slice(0, 2)) evaluate("three_section", assign(courses, [frame, frame, frame]), option);
          }
        }
      }
    }
    const openPatch = (profile) => profile.visibleGap.totalArea > CONTACT;
    if (!args.intent && surfaceMode === "visible_envelope" && allowInternalOverlap) {
      const bestFit = measured.find((proposal) => !proposal.blocker.length && proposal.gapCoverage >= 1 - EPS3 && openPatch(proposal));
      if (!bestFit) {
        const ranked2 = [...measured].sort((a, b) => constraintLoss(a, args.limits) - constraintLoss(b, args.limits));
        const seeds = distinctProposals(ranked2, variations.length > 1 ? 12 : 5);
        for (const seed of seeds) measured.push(...refineProposal(seed, anchorMap, parent, args));
      }
    }
    const summarize = (proposals, examinedCount, strategies2, validatedCount) => ({
      proposals: proposals.sort((a, b) => a.score - b.score),
      examinedCount,
      strategies: strategies2,
      validatedCount
    });
    const strategies = [...new Set(measured.map((proposal) => proposal.strategy))];
    if (surfaceMode !== "visible_envelope") return summarize(measured, measured.length, strategies, measured.length);
    const ranked = measured.sort((a, b) => Number(Boolean(a.blocker.length)) - Number(Boolean(b.blocker.length)) || a.score - b.score);
    const denseProfiles = /* @__PURE__ */ new Map();
    const shortlist = distinctProposals(ranked, 70, true);
    const finalists = shortlist.map((proposal) => {
      if (!denseProfiles.has(proposal.profile)) denseProfiles.set(
        proposal.profile,
        surfaceProfile(proposal.seam, proposal.profile.context.slice(2), args, 13)
      );
      return evaluateCombination(
        proposal.parts,
        proposal.seam,
        proposal.envelope,
        denseProfiles.get(proposal.profile),
        anchorMap,
        proposal.trims,
        args,
        proposal.strategy
      );
    });
    if (!args.intent && allowInternalOverlap && !finalists.some((proposal) => !proposal.blocker.length && proposal.gapCoverage > 0.97)) {
      const rankedFinalists = [...finalists].sort((a, b) => constraintLoss(a, args.limits) - constraintLoss(b, args.limits));
      for (const seed of distinctProposals(rankedFinalists, 4)) finalists.push(...refineProposal(seed, anchorMap, parent, args));
    }
    return summarize(finalists, measured.length, strategies, finalists.length);
  }
  function pinnedCorners(boxes, context2) {
    const matches2 = /* @__PURE__ */ new Map();
    for (const box of boxes) {
      const pivot = lowerPivotCorner(box);
      if (!pivot) continue;
      for (const peer of context2) {
        if (box === peer || peer.id === box.id || !peer.bounds.clone().expandByScalar(0.02).containsPoint(pivot.point)) continue;
        const match = sharedLowerCorners(box, peer).find((item) => item.fold === box.id);
        if (!match) continue;
        const previous = matches2.get(box.id);
        if (!previous || match.distance < previous.match.distance) matches2.set(box.id, { pivot, match });
      }
    }
    return matches2;
  }
  function forcedTextureId(parent) {
    if (Format.per_group_texture && parent?.texture) return parent.texture;
    return Format.single_texture ? globalThis.Texture?.getDefault?.()?.uuid : void 0;
  }
  function plannedGroup(args, parent) {
    if (!args.newGroup) return null;
    return {
      name: args.newGroup,
      origin: parentOffset(parent),
      rotation: [0, 0, 0],
      ...Format.per_group_texture && parent?.texture && { texture: parent.texture }
    };
  }
  function appearance2(part, sources, args, requiredTexture) {
    const source = sources.reduce((best, current) => current.center.distanceToSquared(part.geometry.center) < best.center.distanceToSquared(part.geometry.center) ? current : best);
    const materials = [source, ...sources.filter((box) => box !== source)];
    const faces = {};
    const references2 = [];
    const share = (args.uvMode ?? "inherit_density") !== "none";
    for (const face of part.geometry.faces) {
      const candidates = materials.flatMap((owner) => owner.faces.map((worldFace) => ({ owner, worldFace, face: owner.cube.faces?.[worldFace.id] })));
      const valid = candidates.filter((item) => item.face && item.face.texture !== null && item.face.enabled !== false && (!requiredTexture || (item.face.getTexture?.()?.uuid ?? item.face.texture) === requiredTexture) && (item.owner.cube.box_uv || item.face.uv?.length === 4 && item.face.uv[0] !== item.face.uv[2] && item.face.uv[1] !== item.face.uv[3]));
      valid.sort((a, b) => (Number(b.owner === source) - Number(a.owner === source)) * 0.15 + b.worldFace.normal.dot(face.normal) - a.worldFace.normal.dot(face.normal));
      const reference = valid[0];
      if (!share || !reference) continue;
      faces[face.id] = {
        texture: reference.face.texture,
        uv: [...reference.face.uv ?? [0, 0, 0, 0]],
        rotation: reference.face.rotation ?? 0
      };
      if (reference.face.getTexture?.() || globalThis.Texture?.all?.some((texture) => texture.uuid === reference.face.texture)) {
        references2.push({ face: face.id, referenceCube: reference.owner.cube, referenceFace: reference.worldFace.id });
      }
    }
    return { spec: { ...part.spec, ...Format.box_uv && !Format.optional_box_uv ? {
      box_uv: true,
      uv_offset: [...source.cube.uv_offset ?? [0, 0]]
    } : { box_uv: false }, faces, color: args.color ?? source.cube.color, shade: source.cube.shade }, references: references2 };
  }
  function planIndependentUV(descriptors, parent, options) {
    const detached = descriptors.map((descriptor) => new Cube(descriptor.spec));
    const faces = descriptors.flatMap((descriptor, i) => descriptor.references.map((reference) => ({ cube: detached[i], parent, ...reference })));
    const uv = prepareFaceUvInheritance({ faces, layout: "independent", allowAtlasGrowth: false, ...options });
    return { detached, uv };
  }
  function prepareAppearance(proposal, args, parent) {
    const mode = args.uvMode ?? "inherit_density";
    const renderSpecs = (texture) => proposal.parts.map((part) => appearance2(part, proposal.seam.boxes, args, texture));
    const shared = () => {
      const required = forcedTextureId(parent);
      const descriptors2 = renderSpecs(required);
      const mismatch = required && descriptors2.some((item) => !Object.keys(item.spec.faces).length);
      return {
        descriptors: descriptors2,
        warnings: mismatch ? ["\u76EE\u6807\u7236\u7EA7\u7ED1\u5B9A\u7684\u8D34\u56FE\u4E0E\u6765\u6E90\u4E0D\u540C\uFF0C\u65E0\u6CD5\u76F4\u63A5\u5171\u4EAB UV\u3002"] : [],
        blocking: mismatch ? "SHARED_TEXTURE_MISMATCH" : void 0,
        mode: "share"
      };
    };
    if (mode === "none") return { descriptors: renderSpecs(), warnings: [], mode };
    if (mode === "share") return shared();
    const descriptors = renderSpecs();
    const used = descriptors.reduce((total, item) => total + item.references.length, 0);
    if (!used) {
      const fallback = shared();
      fallback.warnings.push("\u6CA1\u6709\u53EF\u7528\u7684\u53C2\u8003\u7EB9\u7406\uFF0C\u8865\u5757\u53EF\u6CBF\u7528\u6765\u6E90\u989C\u8272\u3002");
      if (mode === "independent") fallback.blocking = "UV_REFERENCE_UNAVAILABLE";
      return fallback;
    }
    const uvOptions = { padding: args.uvPadding ?? 1, copyPixels: args.copyPixels ?? true };
    const { uv } = planIndependentUV(descriptors, parent, uvOptions);
    if (!uv.ok) {
      const fallback = shared();
      fallback.warnings.push(`\u72EC\u7ACB UV \u89C4\u5212\u672A\u5B8C\u6210\uFF08${uv.code}\uFF09\u3002${uv.error}`);
      if (mode === "independent") fallback.blocking = uv.code;
      return fallback;
    }
    return { descriptors, uv, uvOptions, mode: "independent", warnings: [] };
  }
  function captureBounds(proposal) {
    const bounds = new THREE.Box3();
    for (const box of [...proposal.profile.context, ...proposal.parts.map((part) => part.geometry)]) bounds.union(box.bounds);
    return bounds.expandByScalar(0.05);
  }
  function cubeFingerprint(box) {
    const cube = box.cube;
    return [
      box.id,
      cube.parent?.uuid ?? "root",
      cube.parent?.texture,
      cube.from,
      cube.to,
      cube.origin,
      cube.rotation,
      cube.inflate ?? 0,
      cube.stretch,
      !!cube.rescale,
      cube.box_uv,
      cube.uv_offset,
      !!cube.mirror_uv,
      !!cube.locked,
      cube.visibility,
      cube.color,
      cube.shade,
      box.matrix.elements,
      Object.entries(cube.faces ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([id, face]) => [id, face.uv, face.rotation, face.texture, face.enabled])
    ];
  }
  function readSignature(entry) {
    const active3 = Cube.all;
    if (isGroup2(entry.parent) && (!Group.all.includes(entry.parent) || entry.parent.locked)) {
      throw modelError("CANDIDATE_STALE", "\u8865\u5757\u7684\u76EE\u6807\u9AA8\u9ABC\u5DF2\u5220\u9664\u6216\u9501\u5B9A\u3002");
    }
    if (entry.sourceCubes.some((cube) => !active3.includes(cube))) throw modelError("CANDIDATE_STALE", "\u5019\u9009\u7684\u6765\u6E90\u65B9\u5757\u5DF2\u4E0D\u5B58\u5728\u3002");
    const geometryList = active3.filter((cube) => isVisible(cube) || entry.sourceCubes.includes(cube)).map(geometry);
    const contents = geometryList.filter((box) => entry.sourceCubes.includes(box.cube) || box.bounds.intersectsBox(entry.bounds));
    contents.sort((a, b) => a.id.localeCompare(b.id));
    return JSON.stringify([
      parentMatrix(entry.parent, { pose: "edit" }).elements,
      parentOffset(entry.parent),
      forcedTextureId(entry.parent),
      Format.id,
      Format.euler_order,
      Format.bone_rig,
      Format.rotate_cubes,
      Format.per_group_texture,
      Format.single_texture,
      contents.map(cubeFingerprint)
    ]);
  }
  function freshCandidate(entry, args = {}) {
    if (entry.project !== globalThis.Project) throw modelError("PROJECT_CHANGED", "\u5019\u9009\u5C5E\u4E8E\u5176\u4ED6 Blockbench \u5DE5\u7A0B\u3002");
    checkProject({ ...args, modes: ["edit"] });
    const state = projectState();
    if (state.projectId !== entry.state.projectId || state.revision !== entry.state.revision) {
      throw modelError(
        "CANDIDATE_STALE",
        "\u5DE5\u7A0B\u5728\u9884\u89C8\u540E\u5DF2\u4FEE\u6539\uFF0C\u8BF7\u91CD\u65B0\u62DF\u5408\u5019\u9009\u3002",
        { candidateId: entry.id, previewRevision: entry.state.revision, currentRevision: state.revision }
      );
    }
    if (!STAGED.has(entry.id) || readSignature(entry) !== entry.signature) {
      throw modelError("CANDIDATE_STALE", "\u5019\u9009\u7684\u6765\u6E90\u3001\u5468\u56F4\u51E0\u4F55\u6216\u76EE\u6807\u9AA8\u9ABC\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u62DF\u5408\u3002", { candidateId: entry.id });
    }
    return state;
  }
  function lookupCandidate(id) {
    const candidate = STAGED.get(id);
    if (!candidate) throw modelError("CANDIDATE_NOT_FOUND", "\u627E\u4E0D\u5230\u53EF\u5E94\u7528\u7684\u8865\u5757\u5019\u9009\uFF0C\u8BF7\u91CD\u65B0\u9884\u89C8\u3002", { candidateId: id });
    return candidate;
  }
  function resetGapCandidates() {
    STAGED.clear();
  }
  function stage(entry) {
    entry.signature = readSignature(entry);
    STAGED.set(entry.id, entry);
    while (STAGED.size > MAX_STAGED) STAGED.delete(STAGED.keys().next().value);
  }
  function prepareGapCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    const state = freshCandidate(entry, args);
    const appearancePlan = entry.appearance;
    const { detached, uv } = appearancePlan.uvOptions ? planIndependentUV(appearancePlan.descriptors, entry.groupSpec ?? entry.parent, appearancePlan.uvOptions) : {};
    if (uv && !uv.ok) throw modelError(uv.code, uv.error, uv);
    const trimPlans = entry.proposal.trims.map((trim) => trim.plan);
    return {
      elements: [.../* @__PURE__ */ new Set([...trimPlans.flatMap((plan) => plan.elements), ...uv?.elements ?? []])],
      groups: [],
      textures: uv?.textures ?? [],
      outliner: true,
      bitmap: Boolean(uv?.bitmap),
      uv_mode: Boolean(uv?.uv_mode),
      apply(tx) {
        freshCandidate(entry, args);
        for (const [i, trim] of entry.proposal.trims.entries()) {
          trimPlans[i].apply(tx);
          if (geometry(trim.cube).vertices.some((point, index) => point.distanceTo(trim.box.vertices[index]) > 2e-3)) {
            throw modelError("CANDIDATE_GEOMETRY_CHANGED", "\u7F29\u77ED\u540E\u7684\u65B9\u5757\u4E0E\u9884\u89C8\u4E16\u754C\u5750\u6807\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u64A4\u56DE\u672C\u6B21\u4FEE\u6539\u3002");
          }
        }
        const parent = entry.groupSpec ? tx.createGroup(entry.groupSpec, entry.parent) : entry.parent;
        const cubes = appearancePlan.descriptors.map(({ spec }, i) => tx.createCube(detached?.[i] ?? spec, parent));
        for (const [i, cube] of cubes.entries()) {
          const expected = entry.proposal.parts[i].geometry;
          const actual = geometry(cube);
          if (actual.vertices.some((point, index) => point.distanceTo(expected.vertices[index]) > 2e-3)) {
            throw modelError("CANDIDATE_GEOMETRY_CHANGED", "\u521B\u5EFA\u7684\u65B9\u5757\u4E0E\u9884\u89C8\u4E16\u754C\u5750\u6807\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u64A4\u56DE\u672C\u6B21\u4FEE\u6539\u3002");
          }
        }
        uv?.apply(tx);
        tx.afterCommit(() => STAGED.delete(entry.id));
        return {
          ok: true,
          applied: true,
          candidateId: entry.id,
          projectId: state.projectId,
          added: cubes.map((cube) => ({ id: cube.uuid, name: cube.name, parent: cube.parent?.uuid ?? null })),
          resized: entry.proposal.trims.map((trim) => trim.cube.uuid),
          uvMode: appearancePlan.mode
        };
      }
    };
  }
  function commitCandidate(args) {
    const prepared2 = prepareGapCandidate(args);
    const state = projectState();
    const response = runTransaction("YSM \u9576\u5D4C\u8865\u5757", {
      ...prepared2,
      projectId: state.projectId,
      expectedRevision: state.revision,
      operation: { type: "apply_gap_candidate", candidateId: args.candidateId }
    }, prepared2.apply);
    return { ...response, ...projectState() };
  }
  function discardCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    if (entry.project !== globalThis.Project) throw modelError("PROJECT_CHANGED", "\u5019\u9009\u5C5E\u4E8E\u5176\u4ED6 Blockbench \u5DE5\u7A0B\u3002");
    const state = checkProject(args);
    STAGED.delete(entry.id);
    return { ok: true, discarded: true, candidateId: entry.id, ...state };
  }
  function publicSeam(seam, pinned, anchors) {
    return {
      sources: seam.boxes.map((box) => box.id),
      relationship: seam.relation.relationship,
      endFaces: seam.panels.map((panel3) => panel3.face.id),
      referenceFaces: seam.boxes.map((box, i) => ({
        cube: box.id,
        face: seam.panels[i].outerFace.id,
        normal: coords(seam.panels[i].outerFace.normal)
      })),
      anchors: seam.boxes.map((box, i) => anchors.get(box.id) ?? { cube: box.id, type: "face", id: seam.panels[i].face.id }),
      preservedLowerCorners: seam.boxes.map((box) => pinned.get(box.id)?.match).filter(Boolean),
      outerSeamSamples: seam.seams.map((item) => ({
        fraction: item.height,
        a: coords(item.start),
        b: coords(item.end),
        distance: round(item.length),
        open: item.supported
      }))
    };
  }
  function candidateReport(entry, blockers) {
    const { id, proposal, appearance: style } = entry;
    const { profile, visibleGap, peak, peakNormal } = proposal;
    const affected = new Set(visibleGap.misses.flatMap(({ point, normal }) => profile.affected(point, normal)));
    for (const part of proposal.parts) {
      for (const face of part.geometry.faces) {
        for (const view of profile.affected(face.center, face.normal)) affected.add(view);
      }
    }
    if (peak) for (const view of profile.affected(peak, peakNormal)) affected.add(view);
    const resizes = proposal.trims.map((trim) => ({
      cube: trim.cube.uuid,
      axis: `local_${XYZ[trim.axis]}`,
      amount: round(trim.amount),
      before: { from: [...trim.cube.from], to: [...trim.cube.to] },
      after: { from: trim.spec.from, to: trim.spec.to },
      fixedVertex: trim.fixedVertex,
      fixedPosition: trim.fixedPosition,
      ...trim.accessoryFor && { accessoryFor: trim.accessoryFor }
    }));
    const specs = style.descriptors.map(({ spec }) => ({
      name: spec.name,
      from: spec.from,
      to: spec.to,
      origin: spec.origin,
      rotation: spec.rotation,
      inflate: spec.inflate,
      color: spec.color
    }));
    const unresolvedIssues = [...blockers];
    if (visibleGap.visibleGapArea > CONTACT) unresolvedIssues.push("REMAINING_VISIBLE_GAP");
    if (proposal.parts.some((part) => part.zFighting > CONTACT)) unresolvedIssues.push("POTENTIAL_COPLANAR_FLICKER");
    return {
      id,
      candidateId: blockers.length ? null : id,
      eligible: !blockers.length,
      hardConstraintsSatisfied: !blockers.length,
      ...entry.intent && { intent: entry.intent, actualOffset: round(proposal.parts[0].actualOffset), offsetNormal: coords(profile.outward) },
      strategy: proposal.strategy,
      frames: proposal.parts.map((piece) => piece.frame),
      cubeCount: proposal.parts.length,
      gapCoverage: round(proposal.gapCoverage),
      maxProtrusion: round(proposal.maxProtrusion),
      maxExternalProtrusion: round(proposal.maxProtrusion),
      protrusionPosition: peak ? coords(peak) : null,
      internalOverlap: round(proposal.internalOverlap),
      visibleGapArea: round(visibleGap.visibleGapArea),
      visibleOverlapArea: round(proposal.visibleOverlap),
      affectedViews: profile.views.map((view) => view.name).filter((name2) => affected.has(name2)),
      estimatedUvDensityError: round(proposal.parts.reduce((total, part) => total + part.uvDensityError, 0) / proposal.parts.length),
      score: round(proposal.score),
      scoreBreakdown: Object.fromEntries(Object.entries(proposal.scoreBreakdown).map(([key, value]) => [key, round(value)])),
      connected: proposal.connected,
      blockers,
      unresolvedIssues,
      anchorMisses: proposal.anchorMisses,
      evidence: {
        method: entry.surfaceMode === "geometric_envelope" ? "free_end_cross_sections_and_sat_contacts" : "visible_envelope_surface_and_ray_samples",
        gapSamples: proposal.targetSamples,
        volumetricGapCoverage: round(proposal.volumeCoverage),
        protrusionSamples: proposal.surfaceSamples,
        protrusionSurface: proposal.peakKind ?? null,
        referenceFaces: publicSeam(proposal.seam, /* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()).referenceFaces,
        visibleGapSamples: profile.targets.length,
        referenceGapArea: round(visibleGap.totalArea),
        maxInset: round(visibleGap.maxInset),
        uncoveredSurfaceSamples: visibleGap.misses.slice(0, 8).map(({ point }) => coords(point)),
        occludedSurfaceRatio: round(proposal.hidden),
        contacts: proposal.parts.flatMap((piece, index) => piece.contactEvidence.map(({ visibleOcclusion, coplanar, ...contact }) => ({ piece: index + 1, ...contact, visibleOcclusion: round(visibleOcclusion), coplanar: round(coplanar) }))),
        maxNeighborPenetration: round(Math.max(...proposal.parts.map((piece) => piece.foreignDepth))),
        maxInternalPenetration: round(Math.max(0, ...proposal.parts.flatMap((piece) => piece.contactEvidence.filter((contact) => contact.role === "seam_source").map((contact) => contact.penetrationDepth))))
      },
      specs,
      added: specs,
      sourceResizes: resizes.filter((resize) => !resize.accessoryFor),
      accessoryResizes: resizes.filter((resize) => resize.accessoryFor),
      uvMode: style.mode,
      uv: style.uv?.preview,
      warnings: [...style.warnings],
      ...proposal.strategy === "author_demonstration" && { authorTechnique: entry.authorTechnique }
    };
  }
  function renderProposals(entries2, cubes, args, framingEntries = entries2) {
    const width = args.width ?? 320;
    const height = args.height ?? 300;
    const views2 = args.views ?? DEFAULT_VIEWS2;
    const options = {
      views: views2,
      width,
      height,
      customView: { direction: args.customView?.direction ?? VIEW_DIRECTIONS.custom },
      layout: "separate",
      pose: "edit"
    };
    const extraFor = (entry, diagnostic = false) => ({
      candidates: entry.appearance.descriptors.map(({ spec }) => ({ spec: diagnostic ? { ...spec, color: "#ffd16d", faces: {} } : spec, parent: entry.parent })),
      replacements: entry.proposal.trims.map((trim) => ({ cube: trim.cube, spec: trim.spec, parent: trim.cube.parent })),
      markers: diagnostic ? [
        ...entry.proposal.peak ? [{ position: coords(entry.proposal.peak), label: "\u51F8\u8D77", color: "#ff595d" }] : [],
        ...entry.proposal.visibleGap.misses.slice(0, 4).map(({ point }) => ({ position: coords(point), label: "\u53EF\u89C1\u7F1D\u9699", color: "#58a7ff" }))
      ] : void 0
    });
    const allExtras = framingEntries.map((entry) => extraFor(entry));
    const candidates = allExtras.flatMap((item, i) => item.candidates.map((candidate, j) => ({ ...candidate, spec: { ...candidate.spec, uuid: `gap-framing-${i}-${j}` } })));
    const fixed = renderComponent(cubes, options, { candidates, framingOnly: true });
    const common = { ...options, framing: fixed.framing };
    const baseline = renderComponent(cubes, common, { captureCells: true });
    const columns = [{ text: "\u539F\u59CB\u6A21\u578B", normal: baseline, diagnostic: baseline }];
    for (const [index, entry] of entries2.entries()) {
      const normal = renderComponent(cubes, common, { ...extraFor(entry), captureCells: true });
      const diagnostic = renderComponent(cubes, common, { ...extraFor(entry, true), captureCells: true });
      columns.push({ text: `\u5019\u9009 ${entry.column ?? index + 1}`, normal, diagnostic });
    }
    const images = ["normal", "diagnostic"].map((kind) => {
      const canvas = document.createElement("canvas");
      const labels = 24;
      canvas.width = width * columns.length;
      canvas.height = (height + labels) * views2.length;
      const ctx = canvas.getContext("2d");
      ctx.font = "14px sans-serif";
      for (const [row, view] of views2.entries()) for (const [column, item] of columns.entries()) {
        const x = width * column;
        const y = (height + labels) * row;
        const cell = item[kind].cells?.find((frame) => frame.view === view);
        if (!cell) throw modelError("PREVIEW_CELLS_UNAVAILABLE", "\u672A\u80FD\u53D6\u5F97\u89C6\u89D2\u753B\u5E03\u3002");
        ctx.fillStyle = "#171920";
        ctx.fillRect(x, y, width, labels);
        ctx.fillStyle = "#f0f2f6";
        ctx.fillText(`${item.text} \xB7 ${view}`, x + 8, y + 16);
        ctx.drawImage(cell.canvas, x, y + labels);
      }
      return { image: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height };
    });
    return { images, framing: common.framing, views: views2 };
  }
  function distinctProposals(proposals, count, preferDifferentStrategies = false) {
    const signatures2 = /* @__PURE__ */ new Set();
    const strategies = /* @__PURE__ */ new Set();
    const firstByStrategy = [];
    const remaining = [];
    for (const proposal of proposals) {
      const signature = JSON.stringify([proposal.parts.map((piece) => piece.geometry.vertices.map((point) => point.toArray().map((value) => Math.round(value * 500)))), proposal.trims.map((trim) => [trim.cube.uuid, Math.round(trim.amount * 500)])]);
      if (signatures2.has(signature)) continue;
      signatures2.add(signature);
      const variant = proposal.parts[0].requestedOffset ?? proposal.strategy;
      if (preferDifferentStrategies && !strategies.has(variant)) {
        strategies.add(variant);
        firstByStrategy.push(proposal);
      } else {
        remaining.push(proposal);
      }
      if (firstByStrategy.length >= count || !preferDifferentStrategies && remaining.length >= count) break;
    }
    return [...firstByStrategy, ...remaining].slice(0, count);
  }
  function similarPreview(a, b) {
    if (a.parts[0].requestedOffset !== b.parts[0].requestedOffset) return false;
    const resolution = 0.03;
    return a.strategy === b.strategy && a.parts.length === b.parts.length && a.trims.length === b.trims.length && Math.abs(a.gapCoverage - b.gapCoverage) <= 5e-3 && a.trims.every((trim, index) => trim.cube === b.trims[index].cube && Math.abs(trim.amount - b.trims[index].amount) <= resolution) && a.parts.every((piece, index) => piece.geometry.vertices.every((point, vertex) => point.distanceToSquared(b.parts[index].geometry.vertices[vertex]) <= resolution * resolution));
  }
  function compactCandidate(report) {
    const {
      candidateId,
      eligible,
      hardConstraintsSatisfied,
      strategy,
      cubeCount,
      intent,
      actualOffset,
      offsetNormal,
      gapCoverage,
      visibleGapArea,
      visibleOverlapArea,
      maxExternalProtrusion,
      sourceResizes,
      accessoryResizes,
      unresolvedIssues,
      blockers,
      warnings,
      uvMode,
      anchorMisses,
      connected,
      preview: preview2
    } = report;
    return {
      candidateId,
      eligible,
      hardConstraintsSatisfied,
      strategy,
      cubeCount,
      intent,
      actualOffset,
      offsetNormal,
      gapCoverage,
      visibleGapArea,
      visibleOverlapArea,
      maxExternalProtrusion,
      sourceResizes,
      accessoryResizes,
      maxNeighborPenetration: report.evidence.maxNeighborPenetration,
      unresolvedIssues,
      blockers,
      warnings,
      uvMode,
      anchorMisses,
      connected,
      ...preview2 && { column: preview2.column }
    };
  }
  function inspectCandidate(args) {
    const entry = lookupCandidate(args.candidateId);
    const state = freshCandidate(entry, args);
    const data = { ...state, candidate: entry.report, warnings: entry.fitWarnings, applied: false };
    if (args.visualize === false) return data;
    const { cubes, options, framingEntries } = entry.comparison;
    const preview2 = renderProposals([entry], cubes, options, framingEntries);
    return imageResponse({ ...data, views: preview2.views, framing: preview2.framing }, preview2.images);
  }
  function fitGap(request) {
    const limits = fittingLimits(request);
    const state = checkProject({ ...request, modes: ["edit"] });
    const sourceCubes = resolveCubes(request.sources, { includeChildren: true });
    if (sourceCubes.length < 2 || sourceCubes.length > 32) throw modelError("INVALID_SOURCES", "\u8BF7\u9009\u62E9 2 \u81F3 32 \u4E2A\u4E0D\u540C\u7684\u6765\u6E90\u65B9\u5757\u3002");
    if (request.mode === "double" && limits.maxCubeCount < 2) throw modelError("INCOMPATIBLE_CONSTRAINTS", "\u53CC\u5757\u6A21\u5F0F\u81F3\u5C11\u5141\u8BB8\u521B\u5EFA\u4E24\u4E2A\u65B9\u5757\u3002");
    if (request.trimAmounts && (!limits.allowSourceResize || sourceCubes.length !== 2 || request.trimAmounts.some((amount) => amount > limits.maxTrim) || !limits.allowAsymmetricTrim && request.trimAmounts[0] !== request.trimAmounts[1])) {
      throw modelError("INCOMPATIBLE_CONSTRAINTS", "\u6307\u5B9A\u7F29\u77ED\u91CF\u9700\u8981\u4E24\u4E2A\u6765\u6E90\u3001\u5F00\u542F\u6765\u6E90\u7F29\u77ED\uFF0C\u5E76\u9075\u5B88\u5355\u4FA7\u7F29\u77ED\u91CF\u53CA\u5BF9\u79F0\u9650\u5236\u3002");
    }
    if (request.candidateRotation?.some((angle) => angle !== 0) && !Format.rotate_cubes) {
      throw modelError("INCOMPATIBLE_CONSTRAINTS", "\u5F53\u524D\u6A21\u578B\u683C\u5F0F\u4E0D\u5141\u8BB8\u65CB\u8F6C\u8865\u5757\u3002");
    }
    if (request.customView?.direction.every((value) => value === 0)) throw modelError("INVALID_PREVIEW", "\u76F8\u673A\u65B9\u5411\u4E0D\u80FD\u4E3A\u96F6\u5411\u91CF\u3002");
    const anchors = /* @__PURE__ */ new Map();
    for (const anchor of request.anchors ?? []) {
      const cube = resolveCube(anchor.cube);
      if (!sourceCubes.includes(cube)) throw modelError("INVALID_ANCHOR", "\u951A\u70B9\u5FC5\u987B\u5C5E\u4E8E\u6307\u5B9A\u6765\u6E90\u3002");
      if (anchors.has(cube.uuid)) throw modelError("INVALID_ANCHOR", "\u6BCF\u4E2A\u6765\u6E90\u53EA\u80FD\u6307\u5B9A\u4E00\u4E2A\u63A5\u7F1D\u951A\u70B9\u3002");
      anchors.set(cube.uuid, { ...anchor, cube: cube.uuid });
    }
    const sources = sourceCubes.map(geometry);
    for (const box of sources) if (anchors.has(box.id)) anchorIndices(box, anchors.get(box.id));
    const referenceMap = /* @__PURE__ */ new Map();
    for (const reference of request.referenceFaces ?? []) {
      const cube = resolveCube(reference.cube);
      const box = sources.find((item) => item.cube === cube);
      if (!box || referenceMap.has(box.id) || !faceAvailable(box, box.faces.find((face) => face.id === reference.face))) {
        throw modelError("INVALID_REFERENCE_FACE", "\u6BCF\u4E2A\u53C2\u8003\u9762\u5FC5\u987B\u4E3A\u6307\u5B9A\u6765\u6E90\u7684\u53EF\u7528\u5916\u8868\u9762\uFF0C\u540C\u4E00\u6765\u6E90\u53EA\u63A5\u53D7\u4E00\u4E2A\u53C2\u8003\u9762\u3002");
      }
      referenceMap.set(box.id, reference.face);
    }
    let authorSeed;
    const fitWarnings = [];
    if (request.authorTechniqueId || request.authorTechniqueCategory || limits.scoringMode === "author_style") {
      try {
        authorSeed = authorGapTechnique({ id: request.authorTechniqueId, category: request.authorTechniqueCategory });
      } catch (error) {
        fitWarnings.push(`\u4F5C\u8005\u793A\u8303\u4E0D\u53EF\u7528\u3002${error.message}`);
      }
      if (!authorSeed && !fitWarnings.length) fitWarnings.push("\u672A\u627E\u5230\u542B\u53EF\u8FC1\u79FB\u9576\u5D4C\u53C2\u6570\u7684\u5DF2\u83B7\u4F5C\u8005\u8BA4\u53EF\u793A\u8303\u3002");
    }
    const args = { ...request, ...limits, limits, referenceMap, authorSeed, opacityCache: /* @__PURE__ */ new Map() };
    const projectBoxes = Cube.all.filter((cube) => isVisible(cube) && !sourceCubes.includes(cube)).map(geometry);
    const pinned = pinnedCorners(sources, [...sources, ...projectBoxes]);
    const seam = findSeam(sources, anchors, pinned, args);
    if (!seam) return {
      ok: true,
      ...state,
      applied: false,
      status: "no_seam_evidence",
      candidates: [],
      candidateCount: 0,
      constraints: limits,
      reason: "\u5728\u6307\u5B9A\u8303\u56F4\u5185\u627E\u4E0D\u5230\u5E26\u6709\u5916\u9732\u7A7A\u9699\u8BC1\u636E\u7684\u7AEF\u9762\u6216\u81EA\u7531\u7AEF\u3002",
      preservedLowerCorners: [...pinned.values()].map((item) => item.match)
    };
    const parent = workParent(seam.boxes.map((box) => box.cube), args);
    if (isGroup2(parent) && parent.locked) throw modelError("TARGET_LOCKED", "\u8865\u5757\u7236\u9AA8\u9ABC\u5DF2\u9501\u5B9A\u3002");
    const mainIds = new Set(seam.boxes.map((box) => pinned.get(box.id)?.match.main).filter(Boolean));
    const pairIds = new Set(seam.boxes.map((box) => box.id));
    const available = [...sources, ...projectBoxes].filter((box) => !pairIds.has(box.id));
    const seamBounds = new THREE.Box3().setFromPoints(seam.panels.flatMap((panel3) => [...panel3.outer, ...panel3.inner]));
    const sceneRadius = limits.maxGap + (limits.offsetRange?.[1] ?? 0);
    const scene = available.filter((box) => boundsDistance(seamBounds, box.bounds) <= sceneRadius);
    const { proposals: measured, examinedCount, strategies, validatedCount } = search2(seam, anchors, pinned, parent, scene, args);
    const limit2 = args.candidateCount ?? 3;
    const feasible = distinctProposals(measured.filter((proposal) => !proposal.blocker.length), limit2 + 12, true);
    const fallbacks = distinctProposals(measured.filter((proposal) => proposal.blocker.length).sort((a, b) => constraintLoss(a, limits) - constraintLoss(b, limits)), limit2 + 3);
    const results = [];
    const renderEntries = [];
    const rejected = [];
    const groupSpec = plannedGroup(args, parent);
    const append = (proposal) => {
      const style = prepareAppearance(proposal, args, groupSpec ?? parent);
      const blockers = [...proposal.blocker, ...style.blocking ? [style.blocking] : []];
      const uuid = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const entry = {
        id: `gap_${uuid}`,
        appearance: { descriptors: style.descriptors, mode: style.mode, uvOptions: style.uvOptions },
        proposal,
        parent,
        groupSpec,
        state,
        project: globalThis.Project,
        surfaceMode: limits.surfaceMode,
        intent: args.intent,
        authorTechnique: authorSeed && { id: authorSeed.id, revision: authorSeed.revision, category: authorSeed.category },
        bounds: captureBounds(proposal),
        sourceCubes: [.../* @__PURE__ */ new Set([...sourceCubes, ...proposal.trims.map((trim) => trim.cube)])]
      };
      const report = candidateReport({ ...entry, appearance: style }, blockers);
      if (blockers.length) {
        rejected.push({ report, entry });
        return;
      }
      stage(entry);
      renderEntries.push({ report, entry });
      results.push(report);
    };
    for (const proposal of feasible) {
      if (limits.surfaceMode === "visible_envelope" && renderEntries.some(({ entry }) => similarPreview(entry.proposal, proposal))) continue;
      append(proposal);
      if (results.length >= limit2) break;
    }
    if (results.length < limit2) {
      for (const proposal of fallbacks) {
        if (limits.surfaceMode === "visible_envelope" && rejected.some(({ entry }) => similarPreview(entry.proposal, proposal))) continue;
        append(proposal);
        if (rejected.length >= limit2) break;
      }
    }
    const alternatives = rejected.slice(0, limit2 - results.length);
    renderEntries.push(...alternatives);
    if (new Set(seam.boxes.map((box) => box.cube.parent)).size > 1) fitWarnings.push("\u6765\u6E90\u65B9\u5757\u5C5E\u4E8E\u4E0D\u540C\u7236\u7EA7\uFF0C\u5019\u9009\u6309\u9759\u6001\u7F16\u8F91\u59FF\u6001\u8BA1\u7B97\u3002");
    const output = {
      ok: true,
      ...state,
      applied: false,
      status: results.length ? "candidates_ready" : "constraints_unsatisfied",
      constraints: limits,
      selectedSeam: publicSeam(seam, pinned, anchors),
      candidateCount: results.length,
      examinedCount,
      validatedCount,
      candidateStrategies: strategies,
      candidates: results,
      rejectedCandidates: alternatives.map(({ report }) => report),
      ...results.length ? {} : {
        closestCandidate: rejected[0]?.report ?? null,
        reason: rejected.length ? "\u5DF2\u627E\u5230\u63A5\u7F1D\uFF0C\u4F46\u6D4B\u5F97\u7684\u5019\u9009\u8D85\u51FA\u7EA6\u675F\u3002" : args.trimAmounts ? "\u6307\u5B9A\u7F29\u77ED\u91CF\u65E0\u6CD5\u4FDD\u7559\u951A\u70B9\u6216\u5F62\u6210\u53EF\u6C42\u89E3\u7684\u63A5\u7F1D\u3002" : "\u672A\u80FD\u5728\u5F53\u524D\u7236\u7EA7\u6216\u683C\u5F0F\u4E2D\u751F\u6210\u6EE1\u8DB3\u57FA\u672C\u5C3A\u5BF8\u7684\u8865\u5757\u3002"
      }
    };
    const previews = [];
    if (renderEntries.length) {
      const previewCubes = [.../* @__PURE__ */ new Set([
        ...seam.boxes.map((box) => box.cube),
        ...available.filter((box) => mainIds.has(box.id)).map((box) => box.cube),
        ...renderEntries.flatMap(({ entry }) => entry.proposal.trims.map((trim) => trim.cube))
      ])];
      const { views: views2, width, height, customView } = args;
      const comparison = {
        cubes: previewCubes,
        options: { views: views2, width, height, customView },
        framingEntries: renderEntries.map(({ entry }) => ({ appearance: entry.appearance, parent: entry.parent, proposal: { trims: entry.proposal.trims } }))
      };
      for (const [i, { entry, report }] of renderEntries.entries()) {
        entry.column = i + 1;
        if (report.eligible) Object.assign(entry, { comparison, report: structuredClone(report), fitWarnings });
      }
      if (args.visualize ?? args.responseMode !== "compact") try {
        const preview2 = renderProposals(renderEntries.map(({ entry }) => entry), previewCubes, args);
        previews.push(...preview2.images);
        output.preview = {
          imageIndexes: { normal: 1, diagnostic: 2 },
          framing: preview2.framing,
          views: preview2.views,
          width: previews[0].width,
          height: previews[0].height,
          compare: true
        };
        for (const [i, { report }] of renderEntries.entries()) report.preview = { ...output.preview, imageIndex: 1, column: i + 1 };
      } catch (error) {
        fitWarnings.push(`\u9884\u89C8\u56FE\u4E0D\u53EF\u7528\uFF08${error.code ?? "RENDER_FAILED"}\uFF09\u3002${error.message}`);
      }
    }
    if (fitWarnings.length) output.warnings = fitWarnings;
    if (args.responseMode === "compact") {
      output.candidates = results.map(compactCandidate);
      output.rejectedCandidates = output.rejectedCandidates.map(compactCandidate);
      if (output.closestCandidate) output.closestCandidate = compactCandidate(output.closestCandidate);
      delete output.candidateStrategies;
    }
    if (args.previewOnly === false && results.length) {
      Object.assign(output, commitCandidate({ candidateId: results[0].candidateId, projectId: state.projectId, expectedRevision: state.revision }));
    }
    return imageResponse(output, previews);
  }
  function gapTools(z) {
    const project4 = projectParameters(z);
    const candidate = z.object({ ...project4, candidateId: z.string().min(1) });
    const weights = Object.fromEntries(Object.keys(WEIGHTS).map((key) => [key, z.number().nonnegative().max(100).optional()]));
    return [{
      name: "fit_gap_cube",
      description: "\u5728\u865A\u62DF\u573A\u666F\u8BD5\u7B97\u4FDD\u6301\u53EF\u89C1\u5916\u8868\u9762\u548C\u56FA\u5B9A\u4E0B\u89D2\u7684\u9576\u5D4C\u8865\u5757\uFF0C\u8FD4\u56DE\u540C\u673A\u4F4D\u89C6\u89D2\u8868\u4E0E\u7EA6\u675F\u8BC1\u636E\u3002\u9ED8\u8BA4\u4EC5\u9884\u89C8\u3002",
      parameters: z.object({
        ...project4,
        responseMode: z.enum(["standard", "compact"]).optional(),
        sources: z.array(z.string()).min(2).max(32).optional(),
        anchors: z.array(z.object({ cube: z.string(), type: z.enum(["vertex", "edge", "face"]), id: z.string() })).max(2).optional(),
        mode: z.enum(["auto", "single", "double", "lining", "decorative"]).optional(),
        intent: z.enum(["raised_pleat", "inset_join"]).optional(),
        offsetRange: z.tuple([z.number().nonnegative().max(8), z.number().nonnegative().max(8)]).optional(),
        surfaceMode: z.enum(["visible_envelope", "geometric_envelope"]).optional(),
        scoringMode: z.enum(["strict_geometry", "ysm_artistic", "author_style"]).optional(),
        referenceFaces: z.array(z.object({ cube: z.string(), face: z.enum(FACES2) })).max(2).optional(),
        preserveOuterSurface: z.boolean().optional(),
        preserveOuterContour: z.boolean().optional(),
        preferInset: z.boolean().optional(),
        targetInset: z.number().nonnegative().max(8).optional(),
        allowInternalOverlap: z.boolean().optional(),
        allowVisibleOverlap: z.boolean().optional(),
        maxNeighborPenetration: z.number().nonnegative().max(32).optional(),
        allowSourceResize: z.boolean().optional(),
        maxTrim: z.number().positive().max(8).optional(),
        resizeMode: z.literal("free_end_only").optional(),
        preserveAnchors: z.literal(true).optional(),
        allowSourceRotation: z.literal(false).optional(),
        allowSourceTranslation: z.literal(false).optional(),
        allowAsymmetricTrim: z.boolean().optional(),
        syncTrims: z.boolean().optional(),
        trimAmounts: z.tuple([z.number().nonnegative().max(8), z.number().nonnegative().max(8)]).optional(),
        candidateRotation: z.tuple([z.number().min(-360).max(360), z.number().min(-360).max(360), z.number().min(-360).max(360)]).optional(),
        authorTechniqueId: z.string().min(1).optional(),
        authorTechniqueCategory: z.string().min(1).optional(),
        maxCubeCount: z.number().int().min(1).max(3).optional(),
        maxGap: z.number().positive().max(32).optional(),
        maxProtrusion: z.number().nonnegative().max(8).optional(),
        maxExternalProtrusion: z.number().nonnegative().max(8).optional(),
        minGapCoverage: z.number().positive().max(1).optional(),
        preferredThickness: z.union([z.literal("inherit"), z.number().positive().max(32)]).optional(),
        uvMode: z.enum(["inherit_density", "share", "independent", "none"]).optional(),
        uvPadding: z.number().int().min(0).max(32).optional(),
        copyPixels: z.boolean().optional(),
        candidateCount: z.number().int().min(1).max(5).optional(),
        previewOnly: z.boolean().optional(),
        visualize: z.boolean().optional(),
        weights: z.object(weights).optional(),
        parent: z.string().optional(),
        newGroup: z.string().trim().min(1).max(80).optional(),
        name: z.string().trim().min(1).max(80).optional(),
        color: z.number().int().min(0).max(7).optional(),
        inflate: z.number().min(-0.25).max(0.25).optional(),
        views: z.array(z.enum(Object.keys(VIEW_DIRECTIONS))).min(1).max(6).optional(),
        customView: z.object({ direction: z.tuple([z.number(), z.number(), z.number()]) }).optional(),
        width: z.number().int().min(96).max(768).optional(),
        height: z.number().int().min(96).max(768).optional()
      }),
      execute: fitGap
    }, {
      name: "inspect_gap_candidate",
      description: "\u6309\u5DF2\u6682\u5B58\u7684\u5019\u9009 ID \u5C55\u5F00\u539F\u65B9\u6848\u548C\u5BF9\u7167\u56FE\uFF0C\u4E0D\u91CD\u65B0\u6C42\u89E3\uFF1Bvisualize:false \u53EA\u53D6\u5B8C\u6574\u62A5\u544A\u3002",
      parameters: candidate.extend({ visualize: z.boolean().optional() }),
      execute: inspectCandidate
    }, {
      name: "apply_gap_candidate",
      description: "\u6821\u9A8C\u9884\u89C8\u7684\u5DE5\u7A0B\u4FEE\u8BA2\u53F7\u548C\u51E0\u4F55\u7B7E\u540D\uFF0C\u5728\u5355\u4E2A Undo \u4E8B\u52A1\u4E2D\u5E94\u7528\u8865\u5757\u5019\u9009\u3002",
      parameters: candidate,
      execute: commitCandidate
    }, {
      name: "discard_gap_candidate",
      description: "\u4ECE\u5F53\u524D\u5DE5\u7A0B\u6E05\u9664\u6307\u5B9A\u8865\u5757\u5019\u9009\u3002",
      parameters: candidate,
      execute: discardCandidate
    }];
  }

  // src/inspection-control.js
  var inspectionNames = /* @__PURE__ */ new Set(["inspect_silhouette", "inspect_intersections", "inspect_gaps", "inspect_z_fighting"]);
  var active = /* @__PURE__ */ new Map();
  var MAX_JOBS = 4;
  function inspectionSchema(z, tool) {
    if (!inspectionNames.has(tool.name)) return tool.parameters;
    return tool.parameters.extend({ inspectionId: z.string().min(1).max(128).optional().describe("\u53EF\u9009\u8C03\u7528\u7F16\u53F7\u3002\u63D0\u4F9B\u540E\uFF0C\u53E6\u4E00 MCP \u8C03\u7528\u53EF\u53D6\u6D88\u672C\u6B21\u626B\u63CF\u3002") });
  }
  async function runInspection(tool, args, context2) {
    if (!inspectionNames.has(tool.name) || !args.inspectionId) return tool.execute(args, context2);
    const { projectId } = checkProject(args);
    const key = JSON.stringify([projectId, args.inspectionId]);
    if (active.has(key)) throw modelError("INSPECTION_ID_IN_USE", "\u8BE5\u7F16\u53F7\u5DF2\u5728\u626B\u63CF\u4E2D\u3002");
    if (active.size >= MAX_JOBS) throw modelError("INSPECTION_QUEUE_FULL", "\u5F53\u524D\u6B63\u5728\u8FDB\u884C\u591A\u9879\u6A21\u578B\u68C0\u67E5\u3002");
    const controller = new AbortController();
    active.set(key, controller);
    const signal = context2?.signal ? AbortSignal.any([context2.signal, controller.signal]) : controller.signal;
    try {
      return await tool.execute(args, { ...context2, signal });
    } finally {
      if (active.get(key) === controller) active.delete(key);
    }
  }
  function inspectionControlTools(z) {
    return [{
      name: "cancel_model_inspection",
      description: "\u4F7F\u7528\u5F53\u524D projectId \u4E0E\u68C0\u67E5\u8C03\u7528\u7684 inspectionId \u8BF7\u6C42\u53D6\u6D88\u5206\u6279\u626B\u63CF\u3002",
      parameters: z.object({ projectId: z.string().min(1), inspectionId: z.string().min(1).max(128) }),
      execute({ projectId, inspectionId }) {
        checkProject({ projectId });
        const controller = active.get(JSON.stringify([projectId, inspectionId]));
        controller?.abort();
        return { ...projectState(), inspectionId, status: controller ? "cancellation_requested" : "unknown" };
      }
    }];
  }
  function cancelAllInspections() {
    for (const controller of active.values()) controller.abort();
    active.clear();
  }

  // src/write-guard.js
  var LIMIT = 128;
  var TTL = 15 * 6e4;
  var modelWrites = /* @__PURE__ */ new Set([
    "apply_model_operations",
    "apply_gap_candidate",
    "resize_from_anchor",
    "adaptive_vertex_extrude",
    "create_bent_cube_chain",
    "create_edge_trim",
    "create_layered_cubes",
    "mirror_component"
  ]);
  var previewWrites = /* @__PURE__ */ new Set([
    "fit_gap_cube",
    "assign_uv_inherit_density",
    "rotate_linked_cubes",
    "paint_face_grid",
    "shade_model_base",
    "generate_ysm_motion",
    "create_hollow_shell",
    "create_cube_array",
    "create_grid_relief"
  ]);
  function isModelWrite(name2, args) {
    return modelWrites.has(name2) || previewWrites.has(name2) && args.previewOnly === false;
  }
  function protectSchema(z, tool) {
    const always = modelWrites.has(tool.name);
    if (!always && !previewWrites.has(tool.name)) return tool.parameters;
    const projectId = z.string().min(1).describe("\u4ECE get_model_project_state \u8BFB\u53D6\u7684\u5F53\u524D\u5DE5\u7A0B UUID\u3002");
    const expectedRevision = z.number().int().nonnegative().describe("\u4ECE get_model_project_state \u8BFB\u53D6\u7684\u5F53\u524D\u5DE5\u7A0B\u4FEE\u8BA2\u53F7\u3002");
    return tool.parameters.extend({
      projectId: always ? projectId : projectId.optional(),
      expectedRevision: always ? expectedRevision : expectedRevision.optional(),
      operationId: z.string().min(1).max(128).optional().describe("\u5199\u64CD\u4F5C\u7684\u53EF\u9009\u5E42\u7B49\u6807\u8BC6\u3002\u540C\u4E00\u6B21\u63D0\u4EA4\u91CD\u8BD5\u65F6\u4F7F\u7528\u76F8\u540C\u53C2\u6570\u548C\u6807\u8BC6\u3002")
    });
  }
  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
    return value;
  }
  function createWriteLedger(now = Date.now) {
    const entries2 = /* @__PURE__ */ new Map();
    const keyOf = (projectId, id) => JSON.stringify([projectId, id]);
    function prune2() {
      const time = now();
      for (const [key, entry] of entries2) {
        if (entry.status !== "pending" && time - entry.updatedAt >= TTL) entries2.delete(key);
      }
    }
    function query({ projectId, operationId }) {
      checkProject({ projectId });
      prune2();
      const entry = entries2.get(keyOf(projectId, operationId));
      if (!entry) return { status: "unknown", operationId };
      const { name: name2, status, result, updatedAt } = entry;
      return { operationId, tool: name2, status, result, updatedAt };
    }
    async function execute2(name2, args, run) {
      if (!args.projectId || args.expectedRevision === void 0) {
        throw modelError("PROJECT_GUARD_REQUIRED", "\u5199\u64CD\u4F5C\u9700\u8981 projectId \u548C expectedRevision\u3002\u8BF7\u5148\u8BFB\u53D6\u5F53\u524D\u5DE5\u7A0B\u72B6\u6001\u3002");
      }
      checkProject({ projectId: args.projectId });
      if (!args.operationId) {
        checkProject(args);
        return run();
      }
      prune2();
      const key = keyOf(args.projectId, args.operationId);
      const signature = JSON.stringify(canonical(args));
      const previous = entries2.get(key);
      if (previous) {
        if (previous.name !== name2 || previous.signature !== signature) {
          throw modelError("OPERATION_ID_CONFLICT", "\u6B64 operationId \u5DF2\u5BF9\u5E94\u53E6\u4E00\u7EC4\u53C2\u6570\u3002");
        }
        if (previous.status === "pending") throw modelError("OPERATION_PENDING", "\u6B64\u5199\u64CD\u4F5C\u4ECD\u5728\u5904\u7406\u4E2D\uFF0C\u8BF7\u67E5\u8BE2\u5176\u72B6\u6001\u3002");
        if (previous.failure) throw previous.failure;
        return previous.result;
      }
      checkProject(args);
      if (entries2.size >= LIMIT) {
        const oldest = [...entries2].filter(([, entry2]) => entry2.status !== "pending").sort(([, a], [, b]) => a.updatedAt - b.updatedAt)[0];
        if (!oldest) throw modelError("OPERATION_QUEUE_FULL", "\u8FD1\u671F\u5199\u64CD\u4F5C\u4ECD\u5728\u5904\u7406\u4E2D\u3002");
        entries2.delete(oldest[0]);
      }
      const entry = { name: name2, signature, status: "pending", updatedAt: now() };
      entries2.set(key, entry);
      try {
        const result = await run();
        let data = result;
        if (result?.content) {
          const text = result.content.find((item) => item.type === "text")?.text;
          if (text) {
            try {
              data = JSON.parse(text);
            } catch {
              data = { message: text };
            }
          } else data = {};
        }
        entry.result = data;
        entry.status = result?.isError || data?.ok === false ? "failed" : data?.applied === false ? "no_change" : "completed";
        return result;
      } catch (error) {
        entry.status = "failed";
        entry.failure = error;
        entry.result = { code: error.code || "TOOL_FAILED", error: error.message };
        throw error;
      } finally {
        entry.updatedAt = now();
      }
    }
    return { query, execute: execute2, clear: () => entries2.clear() };
  }

  // src/link-cache.js
  var trees = /* @__PURE__ */ new Map();
  var ttl = 10 * 6e4;
  var pose = { pose: "edit", includeInflate: false };
  function resetLinkCache() {
    trees.clear();
  }
  function uvSignature(cube) {
    return JSON.stringify([
      cube.box_uv,
      cube.uv_offset,
      cube.mirror_uv,
      cube.autouv,
      Object.entries(cube.faces).map(([key, face]) => [key, face.uv, face.rotation, face.texture])
    ]);
  }
  function fingerprint(cubes) {
    return JSON.stringify(cubes.map((cube) => {
      const parents = [];
      for (let node = cube.parent; node instanceof Group; node = node.parent) {
        parents.push([node.uuid, node.origin, node.rotation, node.scale, node.getTypeBehavior?.("use_absolute_position")]);
      }
      return [
        cube.uuid,
        cube.from,
        cube.to,
        cube.origin,
        cube.rotation,
        cube.inflate,
        cube.stretch,
        cube.rescale,
        cube.mesh?.rotation.order || Format.euler_order,
        parents,
        parentMatrix(cube.parent, pose).elements,
        geometryFor(cube, pose).matrix.elements,
        cube.faces && uvSignature(cube)
      ];
    }));
  }
  function prune(state, now) {
    for (const [id, tree] of trees) {
      if (tree.project !== Project || tree.projectId !== state.projectId || tree.revision !== state.revision || now - tree.lastUsed >= ttl) trees.delete(id);
    }
  }
  function cacheLinks(state, cubes, links, tolerance) {
    const now = Date.now();
    prune(state, now);
    const id = globalThis.crypto.randomUUID();
    const signature = fingerprint(cubes);
    if (trees.size >= 32) trees.delete(trees.keys().next().value);
    trees.set(id, { ...state, project: Project, cubes, links, tolerance, signature, lastUsed: now });
    return id;
  }
  function readLinks(state, id, tolerance) {
    const now = Date.now();
    prune(state, now);
    const tree = trees.get(id);
    if (!tree || !tree.cubes.every((cube) => Cube.all.includes(cube)) || tree.signature !== fingerprint(tree.cubes)) {
      trees.delete(id);
      throw modelError("STALE_LINK_TREE", "\u5171\u8FB9\u6811\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u8C03\u7528 trace_cube_links\u3002");
    }
    if (tolerance !== void 0 && tolerance !== tree.tolerance) {
      throw modelError("LINK_TOLERANCE_MISMATCH", "\u5BB9\u5DEE\u4E0D\u540C\uFF0C\u8BF7\u91CD\u65B0\u8C03\u7528 trace_cube_links\u3002");
    }
    trees.delete(id);
    tree.lastUsed = now;
    trees.set(id, tree);
    return { links: tree.links.map((link) => ({ ...link })), tolerance: tree.tolerance };
  }

  // src/articulation.js
  var pose2 = { pose: "edit", includeInflate: false };
  var name = "rotate_linked_cubes";
  function linkTree(args) {
    const children = /* @__PURE__ */ new Map();
    const incoming = /* @__PURE__ */ new Map();
    const links = args.links.map((link) => {
      const parent = resolveCube(link.parent);
      const child = resolveCube(link.child);
      if (parent === child || incoming.has(child)) throw modelError("INVALID_LINK_TREE", "\u4E0D\u5141\u8BB8\u81EA\u73AF\u6216\u91CD\u590D\u5B50\u8282\u70B9\u3002");
      if (!children.has(parent)) children.set(parent, []);
      if (!children.has(child)) children.set(child, []);
      children.get(parent).push(child);
      const resolved = { ...link, parent, child };
      incoming.set(child, resolved);
      return resolved;
    });
    const cubes = [...children.keys()];
    const roots = cubes.filter((cube) => !incoming.has(cube));
    function subtree(root2) {
      const nodes = [root2];
      for (const node of nodes) nodes.push(...children.get(node));
      return nodes;
    }
    if (roots.length !== 1 || subtree(roots[0]).length !== cubes.length) {
      throw modelError("INVALID_LINK_TREE", "\u94FE\u63A5\u5FC5\u987B\u6784\u6210\u4E00\u68F5\u8FDE\u901A\u3001\u65E0\u73AF\u7684\u6811\u3002");
    }
    const hinge = incoming.get(resolveCube(args.hinge));
    if (!hinge) throw modelError("INVALID_HINGE", "hinge \u5FC5\u987B\u662F\u94FE\u63A5\u6811\u4E2D\u7684\u975E\u6839\u5B50\u8282\u70B9\u3002");
    const moving = subtree(hinge.child);
    for (const cube of moving) {
      for (let node = cube; node && node !== "root"; node = node.parent) {
        if (node.locked) throw modelError("TARGET_LOCKED", `${node.name} \u5DF2\u9501\u5B9A\u3002`);
      }
    }
    return { links, cubes, hinge, moving };
  }
  function endpoints2(geometry2, edge) {
    const indices2 = edgeVertices[Number(edge.slice(1))];
    const points = indices2.map((index) => geometry2.vertices[index]);
    if (!(points[0].distanceTo(points[1]) > 1e-8)) throw modelError("DEGENERATE_EDGE", "\u4E0D\u80FD\u4F7F\u7528\u96F6\u957F\u5EA6\u94F0\u94FE\u8FB9\u3002");
    return points;
  }
  function seamError({ parent, child, parentEdge, childEdge }, geometries, tolerance) {
    const [a, b] = endpoints2(geometries.get(parent), parentEdge);
    const [c, d] = endpoints2(geometries.get(child), childEdge);
    const error = Math.min(Math.max(a.distanceTo(c), b.distanceTo(d)), Math.max(a.distanceTo(d), b.distanceTo(c)));
    if (!(error <= tolerance)) throw modelError("SEAM_MISMATCH", "\u94FE\u63A5\u4E24\u7AEF\u7684\u4E16\u754C\u8FB9\u4E0D\u91CD\u5408\u3002", {
      parent: parent.uuid,
      child: child.uuid,
      parentEdge,
      childEdge,
      error,
      tolerance
    });
    return error;
  }
  function rotatedSpec(cube, before, transform) {
    const parent = parentMatrix(cube.parent, pose2);
    if (!Number.isFinite(parent.determinant()) || !parent.determinant()) {
      throw modelError("NON_INVERTIBLE_TRANSFORM", "\u7236\u7EA7\u53D8\u6362\u65E0\u6CD5\u6C42\u9006\u3002");
    }
    const inverse2 = parent.invert();
    const local = inverse2.clone().multiply(transform).multiply(before.matrix);
    const delta = new THREE.Vector3().setFromMatrixPosition(local).sub(before.worldPivot.clone().applyMatrix4(inverse2)).toArray();
    const shift = (values) => values.map((v, i) => v + delta[i]);
    const order = cube.mesh?.rotation.order || Format.euler_order || "ZYX";
    const euler = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(local), order);
    const rotation = [euler.x, euler.y, euler.z].map((value) => value * 180 / Math.PI);
    const spec = { from: shift(cube.from), to: shift(cube.to), origin: shift(cube.origin), rotation };
    assertBounds(cube, spec.from, spec.to);
    return spec;
  }
  function rotate(args) {
    const previewOnly = args.previewOnly !== false;
    if (!previewOnly && (!args.projectId || args.expectedRevision === void 0)) {
      throw modelError("PROJECT_GUARD_REQUIRED", "\u63D0\u4EA4\u9700\u8981 projectId \u548C expectedRevision\u3002");
    }
    const state = checkProject({ ...args, modes: ["edit"] });
    if (Format.rotate_cubes === false || Format.rotation_limit || Format.rotation_snap) {
      throw modelError("UNSUPPORTED_ROTATION", "\u672C\u5DE5\u5177\u8981\u6C42\u652F\u6301\u81EA\u7531\u65CB\u8F6C\u65B9\u5757\u7684\u683C\u5F0F\u3002");
    }
    if (!args.angle || !Number.isFinite(args.angle)) throw modelError("INVALID_ANGLE", "\u8BF7\u6307\u5B9A\u975E\u96F6\u65CB\u8F6C\u89D2\u5EA6\u3002");
    if (args.links !== void 0 === (args.linkTreeId !== void 0)) {
      throw modelError("INVALID_LINK_SOURCE", "\u5FC5\u987B\u4E14\u53EA\u80FD\u6307\u5B9A links \u6216 linkTreeId\u3002");
    }
    if (args.linkTreeId !== void 0) {
      const { linkTreeId, ...rest } = args;
      args = { ...rest, ...readLinks(state, linkTreeId, args.tolerance) };
    }
    const { links, cubes, hinge, moving } = linkTree(args);
    const tolerance = args.tolerance ?? 1e-5;
    const before = new Map(cubes.map((cube) => [cube, geometryFor(cube, pose2)]));
    const seams = links.map((link) => ({
      ...link,
      parent: link.parent.uuid,
      child: link.child.uuid,
      beforeError: seamError(link, before, tolerance)
    }));
    const [start, end] = endpoints2(before.get(hinge.parent), hinge.parentEdge);
    const direction = end.clone().sub(start).normalize();
    const transform = new THREE.Matrix4().makeTranslation(...start.toArray()).multiply(new THREE.Matrix4().makeRotationAxis(direction, args.angle * Math.PI / 180)).multiply(new THREE.Matrix4().makeTranslation(...start.clone().negate().toArray()));
    const replacements = moving.map((cube) => ({ cube, spec: rotatedSpec(cube, before.get(cube), transform), uv: uvSignature(cube) }));
    function verify(native) {
      const after = new Map(before);
      const moved2 = replacements.map(({ cube, spec, uv }) => {
        const geometry2 = native ? geometryFor(cube, pose2) : geometryForSpec({
          ...spec,
          stretch: cube.stretch,
          rescale: cube.rescale,
          mesh: cube.mesh
        }, cube.parent, pose2);
        after.set(cube, geometry2);
        const vertexError = Math.max(...before.get(cube).vertices.map((point, i) => point.clone().applyMatrix4(transform).distanceTo(geometry2.vertices[i])));
        if (!(vertexError <= 1e-5)) throw modelError("GEOMETRY_MISMATCH", "\u7236\u7EA7\u53D8\u6362\u6216\u683C\u5F0F\u9650\u5236\u5BFC\u81F4\u65B9\u5757\u4E0D\u80FD\u521A\u6027\u65CB\u8F6C\u3002", { uuid: cube.uuid, vertexError });
        if (uvSignature(cube) !== uv) throw modelError("UV_CHANGED", `\u65B9\u5757 ${cube.name} \u7684 UV \u53D1\u751F\u53D8\u5316\u3002`);
        return { uuid: cube.uuid, name: cube.name, ...spec, vertexError };
      });
      links.forEach((link, i) => {
        seams[i].afterError = seamError(link, after, tolerance);
      });
      return moved2;
    }
    let moved = verify(false);
    const preview2 = args.visualize && renderComponent(cubes, { compare: true, pose: "edit", views: ["front", "iso_front_right"] }, { replacements });
    if (!previewOnly) {
      moved = runTransaction("Rotate linked cubes", {
        elements: moving,
        projectId: state.projectId,
        expectedRevision: state.revision,
        operation: { type: name, ...args }
      }, () => {
        for (const { cube, spec } of replacements) {
          for (const [key, values] of Object.entries(spec)) cube[key].splice(0, 3, ...values);
          cube.preview_controller?.updateTransform?.(cube);
          cube.preview_controller?.updateGeometry?.(cube);
        }
        return verify(true);
      });
    }
    const result = {
      ...checkProject(),
      previewOnly,
      hinge: hinge.child.uuid,
      angle: args.angle,
      tolerance,
      ...args.responseMode === "compact" ? {
        ...args.operationId ? { operationId: args.operationId } : {},
        movedIds: moved.map((item) => item.uuid),
        movedCount: moved.length,
        maxVertexError: Math.max(...moved.map((item) => item.vertexError)),
        maxSeamError: Math.max(...seams.map((item) => Math.max(item.beforeError, item.afterError))),
        anomalies: [],
        ...previewOnly ? { expand: "rotate_linked_cubes previewOnly=true responseMode=standard" } : {}
      } : { axis: { start: start.toArray(), end: end.toArray(), direction: direction.toArray() }, moved, seams }
    };
    if (!preview2) return result;
    return { content: [
      { type: "text", text: JSON.stringify({ ...result, views: preview2.views }) },
      { type: "image", mimeType: "image/png", data: preview2.image.slice("data:image/png;base64,".length) }
    ] };
  }
  function articulationTools(z) {
    const id = z.string().min(1);
    const edge = z.string().regex(/^e(?:[0-9]|1[01])$/);
    return [{
      name,
      description: "\u6309 links \u6216 linkTreeId \u7684\u4E16\u754C\u5171\u8FB9\u65CB\u8F6C\u6307\u5B9A\u5B50\u8282\u70B9\u53CA\u4E0B\u6E38\uFF0C\u5FFD\u7565 inflate\u3002\u9ED8\u8BA4\u53EA\u9884\u89C8\u3002",
      parameters: z.object({
        ...projectParameters(z),
        links: z.array(z.object({ parent: id, child: id, parentEdge: edge, childEdge: edge })).min(1).max(256).optional(),
        linkTreeId: id.optional().describe("\u4E0E links \u4E8C\u9009\u4E00\uFF1B\u5931\u6548\u540E\u91CD\u65B0 trace_cube_links\u3002"),
        responseMode: z.enum(["standard", "compact"]).optional(),
        hinge: id.describe("\u94F0\u94FE\u4E0B\u6E38\u9996\u5757\u7684 UUID \u6216\u552F\u4E00\u540D\u79F0"),
        angle: z.number().min(-360).max(360).describe("\u6CBF\u7236\u8FB9\u8D77\u70B9\u5230\u7EC8\u70B9\u53F3\u624B\u65CB\u8F6C\u7684\u589E\u91CF\u89D2\u5EA6\uFF08\u5EA6\uFF09\uFF0C\u975E\u96F6"),
        tolerance: z.number().positive().max(0.01).optional(),
        visualize: z.boolean().optional(),
        previewOnly: z.boolean().optional()
      }),
      execute: rotate
    }];
  }

  // src/trace-links.js
  function matches(a, b, tolerance) {
    const found = [];
    if (a.bounds.distanceToPoint(b.center) > b.dimensions.length() / 2 + tolerance) return found;
    for (const parent of a.edges) {
      if (parent.length <= tolerance) continue;
      const [p, q] = parent.vertices.map((i) => a.vertices[i]);
      for (const child of b.edges) {
        if (child.length <= tolerance || Math.abs(parent.length - child.length) > tolerance * 2) continue;
        const [r, s] = child.vertices.map((i) => b.vertices[i]);
        const error = Math.min(Math.max(p.distanceTo(r), q.distanceTo(s)), Math.max(p.distanceTo(s), q.distanceTo(r)));
        if (error <= tolerance) found.push({ parentEdge: parent.id, childEdge: child.id });
      }
    }
    return found;
  }
  function trace({ root: root2, targets, tolerance = 1e-5, responseMode }) {
    const cubes = targets.map(resolveCube);
    const ids = cubes.map((cube) => cube.uuid);
    const start = resolveCube(root2).uuid;
    if (!ids.includes(start) || new Set(ids).size !== ids.length) {
      throw modelError("INVALID_LINK_SELECTION", "\u76EE\u6807\u5FC5\u987B\u5305\u542B\u6839\u5757\u4E14\u4E0D\u80FD\u91CD\u590D\u3002");
    }
    const boxes = cubes.map((cube) => geometryFor(cube, { pose: "edit", includeInflate: false }));
    const graph = new Map(ids.map((id) => [id, []]));
    const conflicts = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const options = matches(boxes[i], boxes[j], tolerance);
        if (!options.length) continue;
        const parent = ids[i], child = ids[j];
        if (options.length > 1) {
          conflicts.push({ type: "multiple_edges", parent, child, options });
          continue;
        }
        const [{ parentEdge, childEdge }] = options;
        graph.get(parent).push({ parent, child, parentEdge, childEdge });
        graph.get(child).push({ parent: child, child: parent, parentEdge: childEdge, childEdge: parentEdge });
      }
    }
    const visited = /* @__PURE__ */ new Set([start]);
    const links = [];
    const processed = /* @__PURE__ */ new Set();
    for (const id of visited) {
      for (const link of graph.get(id)) {
        if (processed.has(link.child)) continue;
        if (visited.has(link.child)) conflicts.push({ type: "cycle", ...link });
        else {
          visited.add(link.child);
          links.push(link);
        }
      }
      processed.add(id);
    }
    const unreachable = ids.filter((id) => !visited.has(id));
    const ready = !conflicts.length && !unreachable.length;
    if (responseMode === "compact") {
      const state = checkProject();
      const children = /* @__PURE__ */ new Map();
      if (ready) for (const { parent, child } of links) {
        if (!children.has(parent)) children.set(parent, []);
        children.get(parent).push(child);
      }
      const branches = [...children].filter(([, ids2]) => ids2.length > 1).map(([parent, children2]) => ({ parent, children: children2 }));
      return {
        ...state,
        root: start,
        tolerance,
        ready,
        nodeCount: ids.length,
        branches,
        unreachable,
        ...ready ? { linkTreeId: cacheLinks(state, cubes, links, tolerance) } : {},
        conflicts: conflicts.slice(0, 8).map(({ type, parent, child }) => ({ type, parent, child })),
        conflictCount: conflicts.length,
        omittedConflicts: Math.max(0, conflicts.length - 8),
        expand: "trace_cube_links responseMode=standard"
      };
    }
    return { root: start, tolerance, ready, links: ready ? links : [], conflicts, unreachable };
  }
  function traceTools(z) {
    return [{
      name: "trace_cube_links",
      description: "\u53EA\u8BFB\u8BC6\u522B\u6240\u5217\u65B9\u5757\u5728\u7F16\u8F91\u59FF\u6001\u4E0B\u7684\u5B8C\u6574\u5171\u8FB9\uFF0C\u5FFD\u7565 inflate\u3002\u6307\u5B9A\u6839\u5757\uFF0C\u8FD4\u56DE\u53EF\u4F9B rotate_linked_cubes \u4F7F\u7528\u7684\u6811\uFF1B\u591A\u8FB9\u3001\u73AF\u6216\u65AD\u5F00\u65F6\u4E0D\u731C\u8FDE\u63A5\u3002",
      parameters: z.object({
        root: z.string().min(1),
        targets: z.array(z.string().min(1)).min(2).max(64),
        responseMode: z.enum(["standard", "compact"]).optional().describe("compact \u4EC5\u5728 ready \u65F6\u8FD4\u56DE\u4E34\u65F6 linkTreeId \u4EE3\u66FF links\u3002"),
        tolerance: z.number().positive().max(1e-3).optional()
      }),
      execute: trace
    }];
  }

  // src/face-paint.js
  var FACES3 = ["north", "south", "east", "west", "up", "down"];
  var snapshots = /* @__PURE__ */ new WeakMap();
  var versions = /* @__PURE__ */ new WeakMap();
  var sequence = Date.now() * 1e3;
  function textureVersion(layouts, records) {
    const ids = layouts.map(({ metrics, bitmap }) => {
      const { texture, width, height, uvWidth, uvHeight, source } = metrics;
      const previous = snapshots.get(texture);
      const size = [width, height, uvWidth, uvHeight].join("/");
      if (previous && previous.source === source && previous.size === size && previous.data.every((value, index) => value === bitmap.data[index])) return previous.id;
      const id = ++sequence;
      snapshots.set(texture, { id, size, source, data: bitmap.data });
      return id;
    });
    const scope = records.map(({ cube, key, texture, uv, rotation }) => [cube.uuid, key, texture.uuid, uv, rotation]);
    const signature = JSON.stringify([ids, scope]);
    if (!versions.has(Project)) versions.set(Project, /* @__PURE__ */ new Map());
    const cache = versions.get(Project);
    if (!cache.has(signature)) {
      if (cache.size >= 32) cache.delete(cache.keys().next().value);
      cache.set(signature, `face-${++sequence}`);
    }
    return cache.get(signature);
  }
  function mapping({ rect, rotation, uv, metrics, turned }) {
    if (!rect || rotation % 90 !== 0 || !Number.isFinite(rotation) || !rect.every(Number.isInteger) || rect[0] < 0 || rect[1] < 0 || rect[2] > metrics.width || rect[3] > metrics.height) {
      throw modelError("INVALID_FACE_UV", "\u9700\u8981\u56FE\u96C6\u5185\u975E\u7A7A\u3001\u7269\u7406\u7EB9\u7D20\u5BF9\u9F50\u7684 UV \u548C\u76F4\u89D2\u65CB\u8F6C\u3002");
    }
    const [left, top, right, bottom] = rect;
    const w = right - left, h = bottom - top;
    return {
      width: turned ? h : w,
      height: turned ? w : h,
      index(x, y) {
        let u = x, v = y;
        if (rotation === 90) [u, v] = [y, h - 1 - x];
        if (rotation === 180) [u, v] = [w - 1 - x, h - 1 - y];
        if (rotation === 270) [u, v] = [w - 1 - y, x];
        const column = uv[0] > uv[2] ? right - 1 - u : left + u;
        const row = uv[1] > uv[3] ? bottom - 1 - v : top + v;
        return row * metrics.width + column;
      }
    };
  }
  function readGrid(grid, data) {
    if (grid.width * grid.height > 65536) throw modelError("GRID_TOO_LARGE", "\u8BFB\u53D6\u4E0A\u9650\u4E3A 65536 \u4E2A\u7EB9\u7D20\u3002");
    const symbols = /* @__PURE__ */ new Map();
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const rows = [];
    for (let y = 0; y < grid.height; y++) {
      let row = "";
      for (let x = 0; x < grid.width; x++) {
        const i = grid.index(x, y) * 4;
        if (!data[i + 3]) {
          row += ".";
          continue;
        }
        const hex = "#" + Array.from(data.subarray(i, i + 4), (n) => n.toString(16).padStart(2, "0")).join("");
        if (!symbols.has(hex)) symbols.set(hex, alphabet[symbols.size] ?? String.fromCodePoint(131072 + symbols.size));
        row += symbols.get(hex);
      }
      rows.push(row);
    }
    return { rows, palette: Object.fromEntries([...symbols].map(([hex, symbol]) => [symbol, hex])) };
  }
  function paint(args, grid, set2) {
    const { x = 0, y = 0 } = args;
    const rows = args.rows.map((row) => Array.from(row));
    const width = rows[0]?.length;
    if (!width || rows.some((row) => row.length !== width) || ![x, y].every((n) => Number.isSafeInteger(n) && n >= 0) || x + width > grid.width || y + rows.length > grid.height) {
      throw modelError("INVALID_GRID", "\u77E9\u9635\u9700\u7B49\u5BBD\uFF0C\u4E14\u4E0D\u5F97\u8D85\u51FA\u9762\u5C40\u90E8\u7EB9\u7D20\u8303\u56F4\u3002");
    }
    const colors = /* @__PURE__ */ new Map();
    for (const [symbol, hex] of Object.entries(args.palette)) {
      if (Array.from(symbol).length !== 1 || symbol === "." || !/^#[\da-f]{6}([\da-f]{2})?$/i.test(hex)) {
        throw modelError("INVALID_PALETTE", "\u8C03\u8272\u677F\u952E\u4E3A\u5355\u5B57\u7B26\uFF08\u4E0D\u542B .\uFF09\uFF0C\u989C\u8272\u4E3A #RRGGBB \u6216 #RRGGBBAA\u3002");
      }
      const rgba = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16));
      if (rgba.length === 3) rgba.push(255);
      colors.set(symbol, rgba);
    }
    rows.forEach((row, dy) => row.forEach((symbol, dx) => {
      if (symbol === ".") return;
      const rgba = colors.get(symbol);
      if (!rgba) throw modelError("INVALID_PALETTE", `\u8C03\u8272\u677F\u7F3A\u5C11\u5B57\u7B26 ${symbol}\u3002`);
      if (rgba[3]) set2(grid.index(x + dx, y + dy), rgba);
    }));
  }
  function shade({ levels = 4, strength = 0.35 }, normal, light, grid, data, set2) {
    const level = Math.round((normal.dot(light) + 1) / 2 * (levels - 1));
    const gain = 1 - strength * (1 - level / (levels - 1));
    if (!Number.isFinite(gain)) throw modelError("INVALID_LIGHT", "\u6CD5\u7EBF\u6216\u5149\u7167\u65E0\u6548\u3002");
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const index = grid.index(x, y), i = index * 4;
        if (!data[i + 3]) continue;
        set2(index, [Math.round(data[i] * gain), Math.round(data[i + 1] * gain), Math.round(data[i + 2] * gain), data[i + 3]]);
      }
    }
    return { level, gain };
  }
  function guardSharing(layouts, records) {
    for (const { texture, rect, key, cube } of records) {
      const layout = layouts.get(texture);
      if (!layout?.changedPixels || !rect) continue;
      const [left, top, right, bottom] = pixelBounds(rect);
      const { width, height } = layout.metrics;
      for (let y = Math.max(0, top); y < Math.min(height, bottom); y++) {
        for (let x = Math.max(0, left); x < Math.min(width, right); x++) {
          const index = y * width + x;
          if (layout.mask[index] && ++layout.mask[index] > 2) {
            throw modelError("SHARED_FACE_PIXEL", "\u76EE\u6807\u7EB9\u7D20\u88AB\u591A\u4E2A\u9762\u4F7F\u7528\uFF0C\u8BF7\u5148\u5206\u914D\u72EC\u7ACB UV\u3002", { cubeId: cube.uuid, face: key, x, y });
          }
        }
      }
    }
  }
  function facePng(grid, data) {
    const { width, height } = grid;
    if (width * height > 65536) throw modelError("GRID_TOO_LARGE", "\u9762\u56FE\u9884\u89C8\u4E0A\u9650\u4E3A 65536 \u4E2A\u7EB9\u7D20\u3002");
    const image = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = grid.index(x, y) * 4;
        image.set(data.subarray(i, i + 4), (y * width + x) * 4);
      }
    }
    return encode(width, height, image).source;
  }
  function encode(width, height, pixels, layout) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context2 = canvas.getContext("2d");
    const image = context2.createImageData(width, height);
    image.data.set(pixels);
    context2.putImageData(image, 0, 0);
    if (layout && context2.getImageData(0, 0, width, height).data.some((value, i) => !layout.mask[i >> 2] && value !== layout.bitmap.data[i])) {
      throw modelError("UNAUTHORIZED_PIXEL_CHANGE", "\u753B\u5E03\u8F6C\u6362\u5F71\u54CD\u8BA1\u5212\u5916\u7EB9\u7D20\u3002");
    }
    const source = canvas.toDataURL("image/png");
    if (!source.startsWith("data:image/png;base64,")) throw modelError("BITMAP_PREPARE_FAILED", "\u65E0\u6CD5\u5BFC\u51FA\u8D34\u56FE\u3002");
    return { canvas, source, layout };
  }
  function execute(type, args) {
    const read = type === "get_face_grid", shading = type === "shade_model_base";
    const commit2 = !read && args.previewOnly === false;
    if (commit2 && (!args.projectId || args.expectedRevision === void 0 || !args.expectedTextureVersion)) {
      throw modelError("PAINT_GUARD_REQUIRED", "\u63D0\u4EA4\u9700 projectId\u3001expectedRevision \u53CA\u8BFB\u53D6\u6216\u9884\u89C8\u8FD4\u56DE\u7684 expectedTextureVersion\u3002");
    }
    const state = checkProject(args);
    if (shading && args.all === true && args.targets !== void 0) {
      throw modelError("INVALID_PAINT_SCOPE", "all:true \u4E0E targets \u4E0D\u53EF\u540C\u65F6\u6307\u5B9A\u3002");
    }
    const reader = createUvReader();
    const selected = new Set(shading ? resolveCubes(args.targets, { all: args.all === true }) : [resolveCube(args.target)]);
    if (!read) {
      for (const cube of selected) {
        for (let node = cube; node && node !== "root"; node = node.parent) {
          if (node.locked) throw modelError("TARGET_LOCKED", "\u76EE\u6807\u65B9\u5757\u6216\u7956\u5148\u9AA8\u9ABC\u5DF2\u9501\u5B9A\u3002", { id: node.uuid });
        }
      }
    }
    const all = cubeFaceRecords(Cube.all, reader, false);
    const records = all.filter((r) => selected.has(r.cube) && (shading ? !args.faces || args.faces.includes(r.key) : args.face === r.key));
    if (!records.length) throw modelError("NO_PAINT_FACE", "\u627E\u4E0D\u5230\u542F\u7528\u7684\u76EE\u6807\u9762\u3002");
    const layouts = /* @__PURE__ */ new Map();
    for (const record of records) {
      const { metrics, texture, cube } = record;
      if (!metrics || metrics.frames !== 1 || !Texture.all.includes(texture)) throw modelError("INVALID_TEXTURE", "\u9700\u8981\u5DF2\u52A0\u8F7D\u7684\u5355\u5E27\u8D34\u56FE\u3002");
      if (!read && (texture.locked || !canWriteBitmap(metrics))) {
        throw modelError("BITMAP_READ_ONLY", "\u62D2\u7EDD\u4FEE\u6539\u9501\u5B9A\u5BF9\u8C61\u3001\u5916\u94FE\u6216\u5206\u5C42\u8D34\u56FE\u3002");
      }
      record.grid = mapping(record);
      if (layouts.has(texture)) continue;
      const bitmap = reader.bitmap(metrics);
      if (!bitmap) throw modelError("BITMAP_UNREADABLE", "\u65E0\u6CD5\u8BFB\u53D6\u8D34\u56FE\u50CF\u7D20\u3002");
      layouts.set(texture, { metrics, bitmap, changedPixels: 0 });
    }
    const list = [...layouts.values()];
    const version = textureVersion(list, records);
    if (args.expectedTextureVersion !== void 0 && args.expectedTextureVersion !== version) {
      throw modelError("TEXTURE_VERSION_CONFLICT", "\u8D34\u56FE\u6216\u64CD\u4F5C\u8303\u56F4\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u6216\u9884\u89C8\u3002");
    }
    const result = { ok: true, ...state, textureVersion: version };
    if (read) {
      const { grid, cube, key, texture, uv, rotation, rect } = records[0];
      return {
        ...result,
        cubeId: cube.uuid,
        face: key,
        textureId: texture.uuid,
        uv,
        rotation,
        rect,
        width: grid.width,
        height: grid.height,
        ...readGrid(grid, list[0].bitmap.data)
      };
    }
    const light = shading && new THREE.Vector3(...args.light ?? [-1, 2, -1]).normalize();
    if (shading && !light.lengthSq()) throw modelError("INVALID_LIGHT", "\u8BF7\u63D0\u4F9B\u975E\u96F6\u5149\u6E90\u65B9\u5411\u3002");
    const geometry2 = /* @__PURE__ */ new Map();
    const faces = records.map(({ cube, key, grid, texture }) => {
      const layout = layouts.get(texture), data = layout.bitmap.data;
      const set2 = (index, color) => {
        const i = index * 4;
        if (color.every((value, channel) => data[i + channel] === value)) return;
        layout.output ??= data.slice();
        layout.mask ??= new Uint8Array(data.length / 4);
        layout.output.set(color, i);
        layout.mask[index] = 1;
        layout.changedPixels++;
      };
      const report = { cubeId: cube.uuid, face: key, textureId: texture.uuid, width: grid.width, height: grid.height };
      if (!shading) paint(args, grid, set2);
      else {
        if (!geometry2.has(cube)) geometry2.set(cube, geometryFor(cube, { pose: "edit" }).faces);
        const { normal } = geometry2.get(cube).find((face) => face.id === key);
        Object.assign(report, shade(args, normal, light, grid, data, set2));
      }
      return report;
    });
    guardSharing(layouts, [...all, ...meshFaceRecords(reader)]);
    const changed = list.filter((layout) => layout.changedPixels);
    const changedPixels = changed.reduce((sum, layout) => sum + layout.changedPixels, 0);
    const preview2 = { ...result, applied: false, faces, changedPixels };
    if (!commit2 && !shading && args.visualize) {
      const { bitmap, output } = list[0];
      const images = [bitmap.data, output ?? bitmap.data].map((data) => ({
        type: "image",
        mimeType: "image/png",
        data: facePng(records[0].grid, data).slice("data:image/png;base64,".length)
      }));
      return { content: [{ type: "text", text: JSON.stringify(preview2) }, ...images] };
    }
    if (!commit2 || !changed.length) return preview2;
    const updates = changed.map((layout) => encode(layout.metrics.width, layout.metrics.height, layout.output, layout));
    runTransaction(shading ? "\u6A21\u578B\u57FA\u7840\u7740\u8272" : "\u9762\u5C40\u90E8\u7ED8\u753B", {
      projectId: state.projectId,
      expectedRevision: state.revision,
      modes: ["edit", "paint"],
      bitmap: true,
      textures: changed.map((layout) => layout.metrics.texture),
      operation: { ...args, type }
    }, () => {
      list.forEach(verifyBitmapBase);
      updates.forEach(updateBitmap);
      globalThis.UVEditor?.loadData?.();
    });
    return { ok: true, ...checkProject({ projectId: state.projectId }), applied: true, faces, changedPixels, baseTextureVersion: version };
  }
  function facePaintTools(z) {
    const face = z.enum(FACES3);
    const single = { target: z.string().min(1), face };
    const write = {
      ...projectParameters(z),
      previewOnly: z.boolean().optional(),
      expectedTextureVersion: z.string().min(1).optional().describe("\u63D0\u4EA4\u5FC5\u586B\uFF0C\u590D\u5236\u540C\u4E00\u8303\u56F4\u8BFB\u53D6\u6216\u9884\u89C8\u8FD4\u56DE\u7684 textureVersion\u3002")
    };
    const offset = z.number().int().nonnegative().optional();
    const axis = z.number().finite();
    return [{
      name: "get_face_grid",
      description: "\u6309\u9762\u5C40\u90E8\u4ECE\u5DE6\u4E0A\u5230\u53F3\u4E0B\u8BFB\u53D6\u771F\u5B9E\u7EB9\u7D20\u77E9\u9635\u3001\u8C03\u8272\u677F\u548C\u7EB9\u7406\u7248\u672C\uFF0C\u70B9\u53F7\u8868\u793A\u900F\u660E\u3002",
      parameters: z.object({ ...projectParameters(z), ...single })
    }, {
      name: "paint_face_grid",
      description: "\u6309\u9762\u5C40\u90E8\u7269\u7406\u7EB9\u7D20\u7ED8\u5236\u7B49\u5BBD\u5B57\u7B26\u77E9\u9635\uFF0Cx/y \u9ED8\u8BA4 0\uFF0C\u70B9\u53F7\u548C\u5168\u900F\u660E\u8272\u8DF3\u8FC7\u3002\u9ED8\u8BA4\u53EA\u9884\u89C8\uFF0C\u62D2\u7EDD\u5171\u4EAB\u8986\u76D6\u3002",
      parameters: z.object({
        ...write,
        ...single,
        x: offset,
        y: offset,
        rows: z.array(z.string().min(1).max(8192)).min(1).max(8192),
        visualize: z.boolean().optional().describe("\u4EC5\u9884\u89C8\u65F6\u8FFD\u52A0\u5C40\u90E8\u7ED8\u5236\u524D\u3001\u540E\u4E24\u5F20 PNG\uFF0C\u6700\u591A 65536 \u7EB9\u7D20\u3002"),
        palette: z.record(z.string(), z.string().regex(/^#[\da-f]{6}([\da-f]{2})?$/i))
      })
    }, {
      name: "shade_model_base",
      description: "\u5BF9\u6307\u5B9A\u65B9\u5757\u6216\u9AA8\u9ABC\uFF08\u9ED8\u8BA4\u9009\u533A\uFF09\u6309\u7F16\u8F91\u59FF\u6001\u4E16\u754C\u6CD5\u7EBF\u5206\u7EA7\u7740\u8272\uFF0Clight \u6307\u5411\u5149\u6E90\uFF0C\u4FDD\u7559\u900F\u660E\u5EA6\u3002\u9ED8\u8BA4\u53EA\u9884\u89C8\u3002",
      parameters: z.object({
        ...write,
        targets: z.array(z.string().min(1)).min(1).max(500).optional(),
        all: z.boolean().optional(),
        faces: z.array(face).min(1).max(6).optional(),
        light: z.tuple([axis, axis, axis]).optional(),
        levels: z.number().int().min(2).max(8).optional(),
        strength: z.number().min(0).max(1).optional()
      })
    }].map((tool) => ({ ...tool, execute: (args) => execute(tool.name, args) }));
  }

  // src/reference.js
  var PREFIX = "data:image/png;base64,";
  var MAX_BYTES = 8 * 1024 * 1024;
  var MAX_URL = PREFIX.length + Math.ceil(MAX_BYTES / 3) * 4;
  var MAX_PIXELS2 = 4 * 1024 * 1024;
  var LEGEND = { overlap: [128, 141, 160], missing: [255, 92, 108], extra: [52, 192, 255] };
  var projectIds = /* @__PURE__ */ new WeakMap();
  var masks = /* @__PURE__ */ new Map();
  var loading;
  function resetReferences() {
    masks.clear();
    loading?.abort();
  }
  function project3() {
    if (typeof Project === "undefined" || !Project) throw modelError("NO_ACTIVE_PROJECT", "\u8BF7\u5148\u6253\u5F00\u6A21\u578B\u3002");
    return Project;
  }
  function invalid() {
    throw modelError("INVALID_REFERENCE_PNG", "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u9759\u6001 PNG\uFF1B\u4E0D\u652F\u6301\u8DEF\u5F84\u3001\u8FDC\u7A0B URL \u6216\u52A8\u56FE\u3002");
  }
  function checkSize(bytes) {
    if (bytes > MAX_BYTES) throw modelError("REFERENCE_TOO_LARGE", "PNG \u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 8 MiB\u3002");
  }
  function fromUrl(url) {
    if (typeof url !== "string" || !url.startsWith(PREFIX)) invalid();
    checkSize(Math.floor((url.length - PREFIX.length) / 4) * 3 - (url.endsWith("==") ? 2 : url.endsWith("=") ? 1 : 0));
    const encoded = url.slice(PREFIX.length);
    if (encoded.length % 4 || /[^a-zA-Z0-9+/=]/.test(encoded)) invalid();
    let binary;
    try {
      binary = atob(encoded);
    } catch {
      invalid();
    }
    checkSize(binary.length);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  async function pickBytes(signal) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png";
    const file = await new Promise((resolve2, reject) => {
      const cancel = () => reject(modelError("REFERENCE_CANCELLED", "\u5DF2\u53D6\u6D88\u9009\u62E9\u53C2\u8003\u56FE\u3002"));
      input.oncancel = cancel;
      input.onchange = () => input.files[0] ? resolve2(input.files[0]) : cancel();
      signal.addEventListener("abort", cancel, { once: true });
      input.click();
    });
    checkSize(file.size);
    return new Uint8Array(await file.arrayBuffer());
  }
  function staticPng(bytes) {
    checkSize(bytes.length);
    const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    if (bytes.length < 45 || data.getUint32(0) !== 2303741511 || data.getUint32(4) !== 218765834 || data.getUint32(8) !== 13 || data.getUint32(12) !== 1229472850) invalid();
    const width = data.getUint32(16), height = data.getUint32(20);
    if (!width || !height) invalid();
    if (width > 4096 || height > 4096 || width * height > MAX_PIXELS2) {
      throw modelError("REFERENCE_TOO_LARGE", "\u53C2\u8003\u56FE\u5355\u8FB9\u6700\u591A 4096\uFF0C\u603B\u50CF\u7D20\u6700\u591A 4194304\u3002");
    }
    const parts = [bytes.subarray(0, 33)];
    let hasData = false;
    for (let i = 33; i + 12 <= bytes.length; ) {
      const end = i + 12 + data.getUint32(i);
      if (end > bytes.length || parts.length > 4096) invalid();
      const type = String.fromCharCode(...bytes.subarray(i + 4, i + 8));
      if (type === "IEND") {
        if (!hasData || end !== bytes.length || end !== i + 12) invalid();
        parts.push(bytes.subarray(i, end));
        return { width, height, blob: new Blob(parts, { type: "image/png" }) };
      }
      if (["IDAT", "PLTE", "tRNS"].includes(type)) {
        if (type === "IDAT") hasData = true;
        parts.push(bytes.subarray(i, end));
      } else if (!/^[a-z][a-zA-Z]{3}$/.test(type) || ["acTL", "fcTL", "fdAT"].includes(type)) invalid();
      i = end;
    }
    invalid();
  }
  function context(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw modelError("REFERENCE_CANVAS_UNAVAILABLE", "\u65E0\u6CD5\u521B\u5EFA\u8F6E\u5ED3\u753B\u5E03\u3002");
    return ctx;
  }
  async function decode(bytes) {
    const { width, height, blob } = staticPng(bytes);
    let bitmap;
    try {
      bitmap = await createImageBitmap(blob, { imageOrientation: "none" });
    } catch {
      invalid();
    }
    try {
      if (bitmap.width !== width || bitmap.height !== height) invalid();
      const ctx = context(width, height);
      ctx.drawImage(bitmap, 0, 0);
      return ctx.getImageData(0, 0, width, height);
    } finally {
      bitmap.close();
    }
  }
  function silhouette({ width, height, data }, alphaThreshold, background, tolerance = 0) {
    const mask = new Uint8Array(width * height);
    let left = width, top = height, right = -1, bottom = -1, pixels = 0;
    for (let i = 0; i < mask.length; i++) {
      const p = i * 4;
      if (data[p + 3] < alphaThreshold) continue;
      if (background && Math.abs(data[p] - background[0]) <= tolerance && Math.abs(data[p + 1] - background[1]) <= tolerance && Math.abs(data[p + 2] - background[2]) <= tolerance) continue;
      const x = i % width, y = Math.floor(i / width);
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
      mask[i] = 1;
      pixels++;
    }
    if (!pixels) throw modelError("EMPTY_SILHOUETTE", "\u672A\u63D0\u53D6\u5230\u524D\u666F\uFF0C\u8BF7\u68C0\u67E5\u900F\u660E\u5EA6\u3001\u80CC\u666F\u8272\u3001\u5BB9\u5DEE\u548C\u76F8\u673A\u3002\u767D\u53D1\u767D\u5E95\u5EFA\u8BAE\u6539\u7528\u900F\u660E PNG\u3002");
    return { mask, width, height, pixels, bounds: [left, top, right, bottom] };
  }
  async function setReference({ dataUrl, pickFile, alphaThreshold = 128, background, backgroundTolerance = 12 }, ctx) {
    const owner = project3();
    if (dataUrl !== void 0 === (pickFile === true)) invalid();
    if (loading) throw modelError("REFERENCE_BUSY", "\u6B63\u5728\u8BFB\u53D6\u53E6\u4E00\u5F20\u53C2\u8003\u56FE\u3002");
    const controller = new AbortController();
    loading = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12e4), ...ctx?.signal ? [ctx.signal] : []]);
    try {
      signal.throwIfAborted();
      const image = await decode(pickFile ? await pickBytes(signal) : fromUrl(dataUrl));
      signal.throwIfAborted();
      if (project3() !== owner) throw modelError("REFERENCE_PROJECT_CHANGED", "\u8BFB\u53D6\u671F\u95F4\u5DE5\u7A0B\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u8BBE\u7F6E\u53C2\u8003\u56FE\u3002");
      const warnings = [];
      let rgb = background?.slice(1).match(/../g).map((hex) => parseInt(hex, 16));
      if (!rgb && !image.data.some((value, i) => i % 4 === 3 && value < alphaThreshold)) {
        rgb = Array.from(image.data.slice(0, 3));
        warnings.push("\u672A\u68C0\u6D4B\u5230\u900F\u660E\u80CC\u666F\uFF0C\u6309\u5DE6\u4E0A\u89D2\u989C\u8272\u53BB\u5E95\uFF0C\u8BF7\u786E\u8BA4\u8BE5\u50CF\u7D20\u5C5E\u4E8E\u80CC\u666F\u3002");
      }
      if (rgb && Math.min(...rgb) >= 220) warnings.push("\u767D\u53D1\u767D\u5E95\u7B49\u6D45\u8272\u524D\u666F\u53EF\u80FD\u88AB\u53BB\u9664\uFF0C\u5EFA\u8BAE\u4F7F\u7528\u900F\u660E PNG\u3002");
      const { mask, ...info } = silhouette(image, alphaThreshold, rgb, backgroundTolerance);
      const referenceId = `reference-${crypto.randomUUID()}`;
      const metadata = { ...info, referenceId, alphaThreshold, backgroundRgb: rgb ?? null, backgroundTolerance, warnings };
      masks.delete(projectIds.get(owner));
      if (masks.size >= 4) masks.delete(masks.keys().next().value);
      projectIds.set(owner, referenceId);
      masks.set(referenceId, { mask, ...metadata });
      return metadata;
    } finally {
      loading = void 0;
    }
  }
  function lookup2(id) {
    const current = projectIds.get(project3());
    if (id !== void 0 && (id !== current || !masks.has(id))) throw modelError("REFERENCE_NOT_FOUND", "\u53C2\u8003\u56FE\u4E0D\u5C5E\u4E8E\u5F53\u524D\u5DE5\u7A0B\u6216\u5DF2\u5931\u6548\u3002");
    return masks.get(current);
  }
  function normalize({ bounds: [x, y, right, bottom], width, mask }, size) {
    const w = right - x + 1, h = bottom - y + 1;
    const scale = size / Math.max(w, h);
    const cols = Math.max(1, Math.round(w * scale)), rows = Math.max(1, Math.round(h * scale));
    const dx = Math.floor((size - cols) / 2), dy = Math.floor((size - rows) / 2);
    const out = new Uint8Array(size * size);
    for (let row = 0; row < rows; row++) {
      const source = (y + Math.floor((row + 0.5) * h / rows)) * width + x;
      for (let col = 0; col < cols; col++) {
        out[(row + dy) * size + dx + col] = mask[source + Math.floor((col + 0.5) * w / cols)];
      }
    }
    if (!out.includes(1)) throw modelError("EMPTY_SILHOUETTE", "\u5F52\u4E00\u5316\u540E\u8F6E\u5ED3\u4E3A\u7A7A\uFF0C\u8BF7\u653E\u5927 size \u6216\u88C1\u526A\u53C2\u8003\u56FE\u3002");
    return out;
  }
  function compare({ referenceId, targets, includeChildren, size = 512, view = "front", customView, projection, fov, pose: pose4 }) {
    const reference = lookup2(referenceId);
    if (!reference) throw modelError("REFERENCE_NOT_FOUND", "\u8BF7\u5148\u4E3A\u5F53\u524D\u5DE5\u7A0B\u8BBE\u7F6E\u53C2\u8003\u56FE\u3002");
    const cubes = resolveCubes(targets, { includeChildren });
    const { cells, framing } = renderComponent(cubes, {
      view,
      customView,
      projection,
      fov,
      pose: pose4,
      layout: "single",
      contextMode: "isolate",
      transparent: true,
      width: size,
      height: size
    }, { captureCells: true });
    const model = silhouette(cells[0].canvas.getContext("2d").getImageData(0, 0, size, size), reference.alphaThreshold);
    const expected = normalize(reference, size), actual = normalize(model, size);
    const ctx = context(size, size);
    const heatmap = ctx.createImageData(size, size);
    let intersectionPixels = 0, missingPixels = 0, extraPixels = 0;
    for (let i = 0; i < expected.length; i++) {
      if (!expected[i] && !actual[i]) continue;
      if (expected[i] && actual[i]) intersectionPixels++;
      else if (expected[i]) missingPixels++;
      else extraPixels++;
      heatmap.data.set(expected[i] ? actual[i] ? LEGEND.overlap : LEGEND.missing : LEGEND.extra, 4 * i);
      heatmap.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(heatmap, 0, 0);
    const url = ctx.canvas.toDataURL("image/png");
    if (!url.startsWith(PREFIX)) throw modelError("REFERENCE_PNG_FAILED", "\u65E0\u6CD5\u751F\u6210 PNG \u70ED\u56FE\u3002");
    const unionPixels = intersectionPixels + missingPixels + extraPixels;
    const warnings = [...reference.warnings];
    if (model.bounds.some((value, i) => value === (i < 2 ? 0 : size - 1))) warnings.push("\u6A21\u578B\u8F6E\u5ED3\u89E6\u53CA\u753B\u5E45\u8FB9\u7F18\uFF0C\u8BF7\u68C0\u67E5\u673A\u4F4D\u88C1\u5207\u3002");
    const report = {
      referenceId: reference.referenceId,
      targetIds: cubes.map((cube) => cube.uuid),
      framing,
      pose: pose4 || "viewport",
      normalization: "centered_aspect_fit",
      size,
      referenceBounds: reference.bounds,
      modelBounds: model.bounds,
      iou: intersectionPixels / unionPixels,
      intersectionPixels,
      unionPixels,
      missingPixels,
      extraPixels,
      missingFractionOfReference: missingPixels / (intersectionPixels + missingPixels),
      extraFractionOfModel: extraPixels / (intersectionPixels + extraPixels),
      legend: LEGEND,
      warnings
    };
    return { content: [{ type: "text", text: JSON.stringify(report) }, { type: "image", mimeType: "image/png", data: url.slice(PREFIX.length) }] };
  }
  function referenceTools(z) {
    const preview2 = previewTools(z).find((tool) => tool.name === "preview_component");
    const { targets, includeChildren, view, customView, projection, fov, pose: pose4 } = preview2.parameters.shape;
    const referenceId = z.string().min(1).max(128).optional();
    return [
      {
        name: "set_model_reference",
        description: "\u4E3A\u5F53\u524D\u5DE5\u7A0B\u6682\u5B58\u4E00\u4E2A\u53C2\u8003\u8F6E\u5ED3\u3002\u4E8C\u9009\u4E00\uFF1A\u9759\u6001 PNG dataUrl \u6216 pickFile:true \u7531\u4F5C\u8005\u9009\u56FE\u3002\u9650 8 MiB\u3001\u5355\u8FB9 4096\u30014194304 \u50CF\u7D20\u3002\u4F18\u5148\u900F\u660E\u56FE\uFF1B\u4E0D\u900F\u660E\u56FE\u9ED8\u8BA4\u4EE5\u5DE6\u4E0A\u89D2\u989C\u8272\u53BB\u5E95\u3002",
        parameters: z.object({
          dataUrl: z.string().max(MAX_URL).startsWith(PREFIX).optional(),
          pickFile: z.literal(true).optional(),
          alphaThreshold: z.number().int().min(1).max(255).optional().describe("\u53C2\u8003\u56FE\u548C\u6A21\u578B\u5747\u4FDD\u7559 alpha \u2265 \u6B64\u503C\u7684\u50CF\u7D20\uFF0C\u9ED8\u8BA4 128\u3002"),
          background: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
          backgroundTolerance: z.number().int().min(0).max(255).optional().describe("\u53C2\u8003\u56FE\u53BB\u5E95\u5404 RGB \u901A\u9053\u5BB9\u5DEE\uFF0C\u9ED8\u8BA4 12\u3002")
        }).strict(),
        execute: setReference
      },
      {
        name: "compare_model_reference",
        description: "\u9694\u79BB targets \u6216\u5F53\u524D\u9009\u62E9\u5E76\u6309\u6307\u5B9A\u89C6\u89D2\u79BB\u5C4F\u6E32\u67D3\u3002\u8F6E\u5ED3\u5404\u81EA\u88C1\u8FB9\u540E\u7B49\u6BD4\u5C45\u4E2D\uFF0C\u6BD4\u8F83\u5F62\u72B6\u800C\u975E\u7EDD\u5BF9\u5927\u5C0F\u3001\u4F4D\u7F6E\u6216\u914D\u8272\u3002\u8FD4\u56DE IoU \u548C PNG \u70ED\u56FE\uFF1A\u7EA2\u7F3A\u5931\u3001\u84DD\u591A\u51FA\u3001\u7070\u91CD\u5408\u3002",
        parameters: z.object({
          referenceId,
          targets,
          includeChildren,
          view,
          customView,
          projection,
          fov,
          pose: pose4,
          size: z.number().int().min(64).max(1024).optional()
        }).strict(),
        execute: compare
      },
      {
        name: "clear_model_reference",
        description: "\u6E05\u9664\u5F53\u524D\u5DE5\u7A0B\u7684\u53C2\u8003\u8F6E\u5ED3\uFF0C\u4E0D\u4FEE\u6539\u6A21\u578B\u3002",
        parameters: z.object({ referenceId }).strict(),
        execute({ referenceId: referenceId2 }) {
          const ref = lookup2(referenceId2);
          return { cleared: !!ref && masks.delete(ref.referenceId) };
        }
      }
    ];
  }

  // src/review.js
  var reviews = /* @__PURE__ */ new Map();
  var lifetime = 10 * 60 * 1e3;
  var views = ["front", "back", "left", "right", "top", "bottom", "iso_front_left", "iso_front_right", "iso_bottom_left"];
  var active2;
  var listening = false;
  function finish(record, status, feedback = "") {
    if (record.status !== "pending") return;
    Object.assign(record, { status, feedback, finishedAt: Date.now() });
    if (active2?.record !== record) return;
    const { dialog: dialog2, timer, panel: panel3 } = active2;
    active2 = void 0;
    clearTimeout(timer);
    panel3.remove();
    dialog2.hide();
  }
  function invalidate(record) {
    if (record.status === "approved") record.status = "stale";
    else if (record.status === "pending") finish(record, "stale");
  }
  function leaveProject() {
    reviews.forEach(invalidate);
  }
  function refresh() {
    const state = projectState();
    for (const record of reviews.values()) {
      if (record.projectId !== state.projectId || record.revision !== state.revision) invalidate(record);
      else if (record.status === "pending") {
        if (Date.now() >= record.expiresAt) finish(record, "expired");
        else if (!active2?.panel.isConnected) finish(record, "closed");
      }
    }
    return state;
  }
  function resetReviews() {
    if (active2) finish(active2.record, "closed");
    reviews.clear();
    if (listening) {
      Blockbench.removeListener("unselect_project", leaveProject);
      Blockbench.removeListener("select_project", leaveProject);
      listening = false;
    }
  }
  function getReview({ id }) {
    const state = refresh();
    const snapshot2 = (record) => ({
      ...record,
      targets: [...record.targets],
      views: [...record.views],
      approved: record.status === "approved",
      currentProjectId: state.projectId,
      currentRevision: state.revision
    });
    if (!id) return { reviews: Array.from(reviews.values(), snapshot2).reverse() };
    if (!reviews.has(id)) throw modelError("REVIEW_NOT_FOUND", "\u627E\u4E0D\u5230\u8BE5\u5BA1\u67E5\u8BB0\u5F55\uFF0C\u8BF7\u67E5\u8BE2\u8FD1\u671F\u8BB0\u5F55\u3002");
    return snapshot2(reviews.get(id));
  }
  function showCard(record, image) {
    const panel3 = document.createElement("div");
    panel3.style.cssText = "display:grid;gap:8px;max-height:70vh;overflow:auto;overflow-wrap:anywhere";
    function add2(tag, text) {
      const node = document.createElement(tag);
      node.textContent = text;
      panel3.append(node);
      return node;
    }
    add2("strong", record.title);
    add2("small", `\u5DE5\u7A0B ${record.projectId} \xB7 \u4FEE\u8BA2 ${record.revision} \xB7 \u4EC5\u5BA1\u67E5\u4EE5\u4E0B ${record.cubeCount} \u4E2A\u65B9\u5757\uFF08\u7F16\u8F91\u59FF\u6001\uFF09`);
    add2("small", record.targets.join("\u3001"));
    const preview2 = add2("img", "");
    preview2.alt = record.views.join(" / ");
    preview2.style.cssText = "display:block;width:100%;max-height:41vh;object-fit:contain";
    preview2.src = image;
    add2("p", record.question).style.whiteSpace = "pre-wrap";
    const input = add2("textarea", "");
    input.placeholder = "\u4F5C\u8005\u53CD\u9988\uFF08\u53EF\u9009\uFF0C\u6700\u591A 2000 \u5B57\uFF09";
    input.maxLength = 2e3;
    input.rows = 3;
    const actions2 = add2("div", "");
    actions2.style.cssText = "display:flex;gap:8px;justify-content:flex-end";
    for (const [status, label] of [["rework", "\u8FD4\u5DE5"], ["approved", "\u6279\u51C6\u6B64\u4FEE\u8BA2"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", (event) => {
        if (!event.isTrusted || active2?.record !== record || !button.isConnected) return;
        refresh();
        if (record.status !== "pending" || !preview2.complete || !preview2.naturalWidth) return;
        finish(record, status, input.value.trim().slice(0, 2e3));
      });
      actions2.append(button);
    }
    const close = () => finish(record, "closed");
    const dialog2 = new Dialog("ysm_model_review", {
      title: "YSM \xB7 \u4F5C\u8005\u5BA1\u67E5\uFF0810 \u5206\u949F\u5185\u6709\u6548\uFF09",
      width: 680,
      lines: [],
      buttons: ["\u5173\u95ED"],
      confirmIndex: 0,
      cancelIndex: 0,
      onConfirm: close,
      onCancel: close,
      onButton: close
    });
    dialog2.show();
    const content = dialog2.object?.querySelector(".dialog_content");
    if (!content) {
      dialog2.hide();
      throw modelError("REVIEW_UI_UNAVAILABLE", "\u65E0\u6CD5\u6253\u5F00 Blockbench \u5BA1\u67E5\u5361\u7247\u3002");
    }
    content.replaceChildren(panel3);
    active2 = { record, panel: panel3, dialog: dialog2, timer: setTimeout(() => finish(record, "expired"), lifetime) };
  }
  function requestReview(args) {
    refresh();
    const { projectId, revision } = checkProject(args);
    if (active2) throw modelError("REVIEW_PENDING", "\u5DF2\u6709\u5F85\u5BA1\u5361\u7247\uFF0C\u8BF7\u5148\u7B49\u5F85\u4F5C\u8005\u5904\u7406\u3002", { id: active2.record.id });
    if (typeof Dialog !== "function" || typeof document === "undefined") {
      throw modelError("REVIEW_UI_UNAVAILABLE", "\u9700\u8981 Blockbench \u539F\u751F\u5BF9\u8BDD\u6846\u3002");
    }
    const { title, question, targets, views: views2 = ["front", "right", "iso_front_right"] } = args;
    if (new Set(views2).size !== views2.length) throw modelError("INVALID_PARAMETERS", "\u8BF7\u6307\u5B9A\u4E0D\u540C\u89C6\u89D2\u3002");
    const cubes = resolveCubes(targets);
    if (!cubes.length || cubes.length > 512) throw modelError("REVIEW_TARGET_LIMIT", "\u4E00\u6B21\u5BA1\u67E5\u9700\u8981 1 \u81F3 512 \u4E2A\u65B9\u5757\u3002");
    const { image } = renderComponent(cubes, { views: views2, columns: 2, width: 320, height: 320, pose: "edit", contextMode: "isolate" });
    checkProject({ projectId, expectedRevision: revision });
    if (!listening) {
      Blockbench.on("unselect_project", leaveProject);
      Blockbench.on("select_project", leaveProject);
      listening = true;
    }
    const createdAt = Date.now();
    const record = {
      id: `review-${crypto.randomUUID()}`,
      projectId,
      revision,
      title,
      question,
      targets: [...targets],
      views: [...views2],
      cubeCount: cubes.length,
      createdAt,
      expiresAt: createdAt + lifetime,
      status: "pending",
      feedback: ""
    };
    showCard(record, image);
    reviews.set(record.id, record);
    if (reviews.size > 20) reviews.delete(reviews.keys().next().value);
    return getReview(record);
  }
  function reviewTools(z) {
    const text = (max) => z.string().trim().min(1).max(max);
    return [{
      name: "request_model_review",
      description: "\u5BF9\u6307\u5B9A\u65B9\u5757\u6216\u9AA8\u9ABC\u6253\u5F00\u4F5C\u8005\u5BA1\u67E5\u5361\u7247\u3002\u4E0D\u4F1A\u81EA\u52A8\u6279\u51C6\uFF1B\u7528\u8FD4\u56DE\u7684 id \u67E5\u8BE2\u53CD\u9988\u3002",
      parameters: z.object({
        ...projectParameters(z),
        targets: z.array(text(128)).min(1).max(32),
        title: text(100),
        question: text(500),
        views: z.array(z.enum(views)).min(2).max(4).optional()
      }).strict(),
      execute: requestReview
    }, {
      name: "get_model_review",
      description: "\u6309 id \u67E5\u8BE2\u4F5C\u8005\u53CD\u9988\uFF0C\u7701\u7565 id \u8FD4\u56DE\u6700\u8FD1 20 \u6761\u3002\u4EC5 approved \u4E3A true \u8868\u793A\u5F53\u524D\u5DE5\u7A0B\u4FEE\u8BA2\u5DF2\u83B7\u6279\u51C6\u3002",
      parameters: z.object({ id: text(80).optional() }).strict(),
      execute: getReview
    }];
  }

  // src/rig.js
  var defaults = { body: "Body", head: "Head", leftArm: "LeftArm", rightArm: "RightArm", leftLeg: "LeftLeg", rightLeg: "RightLeg" };
  var pose3 = { pose: "edit", includeInflate: true };
  function resolveRoles(map) {
    const bones = /* @__PURE__ */ new Map();
    const issues = [];
    for (const [role, target] of Object.entries(map)) {
      const byId = Group.all.find((group) => group.uuid === target);
      const matches2 = byId ? [byId] : Group.all.filter((group) => group.name === target);
      if (!matches2.length) {
        issues.push({ code: "MISSING_BONE", role, target, suggestion: "\u68C0\u67E5\u9AA8\u540D\u5927\u5C0F\u5199\uFF0C\u6216\u5728 boneMap \u4E2D\u6307\u5B9A\u73B0\u6709\u7EC4 UUID\u3002" });
        continue;
      }
      const bone = matches2[0];
      const duplicates = Group.all.filter((group) => group.name.toLowerCase() === bone.name.toLowerCase());
      if (duplicates.length > 1) {
        issues.push({
          code: "AMBIGUOUS_BONE",
          role,
          target,
          candidates: duplicates.map((group) => group.uuid),
          suggestion: "\u52A8\u753B\u5BFC\u51FA\u6309\u540D\u79F0\u7ED1\u5B9A\uFF0C\u8BF7\u786E\u4FDD\u9AA8\u540D\u5FFD\u7565\u5927\u5C0F\u5199\u540E\u4ECD\u552F\u4E00\u3002"
        });
        if (!byId) continue;
      }
      if (bones.has(bone)) {
        issues.push({ code: "REUSED_BONE", role, target, otherRole: bones.get(bone), suggestion: "\u4E0D\u540C\u89D2\u8272\u5E94\u6620\u5C04\u81F3\u4E0D\u540C\u7EC4\u3002" });
        continue;
      }
      bones.set(bone, role);
    }
    return { bones, issues };
  }
  function closestPoint(cube, pivot) {
    const { vertices, localVertices, matrix, faces, rank } = geometryForSpec(cube, cube.parent, pose3);
    if (rank < 2 || !matrix.determinant()) return;
    const local = pivot.clone().applyMatrix4(matrix.clone().invert());
    if (new THREE.Box3().setFromPoints(localVertices).containsPoint(local)) return pivot.clone();
    let nearest;
    for (const face of faces) {
      if (!face.area) continue;
      const [a, b, c, d] = face.vertices.map((index) => vertices[index]);
      for (const triangle of [new THREE.Triangle(a, b, d), new THREE.Triangle(b, c, d)]) {
        const point = triangle.closestPointToPoint(pivot, new THREE.Vector3());
        if (!nearest || point.distanceToSquared(pivot) < nearest.distanceToSquared(pivot)) nearest = point;
      }
    }
    return nearest;
  }
  function audit({ boneMap, tolerance = 0.5, ...guard }) {
    const state = checkProject(guard);
    if (!Format.bone_rig) throw modelError("UNSUPPORTED_RIG", "\u5F53\u524D\u683C\u5F0F\u4E0D\u652F\u6301\u9AA8\u67B6\u3002");
    const { bones, issues } = resolveRoles({ ...defaults, ...boneMap });
    const joints = [];
    for (const [group, role] of bones) {
      let visit = function(node) {
        if (node instanceof Group) {
          if (!bones.has(node)) node.children.forEach(visit);
          return;
        }
        if (!(node instanceof Cube)) return;
        const point = closestPoint(node, pivot);
        if (!point) return;
        joint.sampledCubes++;
        const distance = point.distanceTo(pivot);
        if (!joint.nearest || distance < joint.nearest.distance) {
          joint.nearest = { cube: node.uuid, name: node.name, worldPoint: point.toArray(), distance };
        }
      };
      const pivot = new THREE.Vector3().setFromMatrixPosition(parentMatrix(group, pose3));
      const joint = {
        role,
        name: group.name,
        uuid: group.uuid,
        parent: group.parent?.uuid ?? null,
        worldPivot: pivot.toArray(),
        sampledCubes: 0,
        nearest: null
      };
      joints.push(joint);
      if (!joint.worldPivot.every(Number.isFinite)) throw modelError("INVALID_PIVOT", "\u9AA8\u9ABC\u67A2\u8F74\u5750\u6807\u65E0\u6548\u3002", { role, uuid: group.uuid });
      group.children.forEach(visit);
      if (!joint.nearest) {
        issues.push({ code: "NO_CUBE_EVIDENCE", role, uuid: group.uuid, suggestion: "\u8BE5\u7EC4\u65E0\u53EF\u6D4B\u65B9\u5757\uFF1B\u63A7\u5236\u9AA8\u6216\u7F51\u683C\u7EC4\u9700\u4EBA\u5DE5\u590D\u6838\u3002" });
      } else if (joint.nearest.distance > tolerance + 1e-8) {
        issues.push({
          code: "PIVOT_OFFSET",
          role,
          uuid: group.uuid,
          distance: joint.nearest.distance,
          tolerance,
          suggestion: "\u68C0\u67E5\u67A2\u8F74\u4E0E\u6700\u8FD1\u65B9\u5757\u7684\u4E16\u754C\u5750\u6807\uFF1B\u82E5\u4E3A\u6709\u610F\u5916\u7F6E\u7684\u65CB\u8F6C\u4E2D\u5FC3\uFF0C\u53EF\u5FFD\u7565\u3002"
        });
      }
    }
    return {
      ...state,
      pose: "edit",
      tolerance,
      joints,
      issues,
      scope: "\u7F16\u8F91\u59FF\u6001\u4E0B\u67A2\u8F74\u5230\u672C\u7EC4\u53CA\u5B50\u7EC4\u65B9\u5757\u5B9E\u4F53\u7684\u6700\u77ED\u4E16\u754C\u8DDD\u79BB\uFF08\u542B\u81A8\u80C0\uFF0C\u6392\u9664\u5176\u4ED6\u5DF2\u6620\u5C04\u9AA8\u9ABC\u5B50\u6811\uFF09\uFF1B\u975E\u52A8\u753B\u78B0\u649E\u68C0\u6D4B\u3002"
    };
  }
  var templates = {
    idle: { length: 3, rotations: {
      body: [[0, 0, 0], [-1, 0, 0], [-2, 0, 0], [-1, 0, 0], [0, 0, 0]],
      head: [[0, 0, 0], [0, 1, 0], [1.5, 0, 0], [1, -1, 0], [0, 0, 0]]
    } },
    walk: { length: 1, rotations: {
      leftArm: [[-22, 0, 2], [0, 0, 3], [22, 0, 2], [0, 0, 3], [-22, 0, 2]],
      rightArm: [[22, 0, -2], [0, 0, -3], [-22, 0, -2], [0, 0, -3], [22, 0, -2]],
      leftLeg: [[28, 0, 0], [0, 0, 0], [-28, 0, 0], [0, 0, 0], [28, 0, 0]],
      rightLeg: [[-28, 0, 0], [0, 0, 0], [28, 0, 0], [0, 0, 0], [-28, 0, 0]]
    } }
  };
  function commit(plan, bones, state) {
    const project4 = Project;
    const undo = Undo;
    const animations = Animator.animations;
    if (undo.current_save || globalThis.Transformer?.dragging || globalThis.Painter?.painting) {
      throw modelError("EDIT_IN_PROGRESS", "\u8BF7\u5148\u7ED3\u675F\u5F53\u524D\u7F16\u8F91\u3002");
    }
    if (!Format.animation_mode) throw modelError("UNSUPPORTED_ANIMATION", "\u5F53\u524D\u683C\u5F0F\u4E0D\u652F\u6301\u52A8\u753B\u3002");
    const animation = new Animation({ name: plan.name, loop: plan.loop, length: plan.length });
    for (const bone of bones.keys()) {
      const animator = animation.getBoneAnimator(bone);
      for (const { time, rotation: [x, y, z] } of plan.tracks.find((track) => track.uuid === bone.uuid).frames) {
        if (!animator?.addKeyframe({ channel: "rotation", time, interpolation: "linear", data_points: [{ x, y, z }] })) {
          throw modelError("KEYFRAME_FAILED", `\u65E0\u6CD5\u521B\u5EFA ${bone.name} \u65CB\u8F6C\u5E27\u3002`);
        }
      }
    }
    const history = undo.history.slice();
    const index = undo.index;
    const saved = project4.saved;
    const guard = { projectId: state.projectId, expectedRevision: state.revision };
    checkProject(guard);
    try {
      undo.initEdit({ animations: [] });
      checkProject(guard);
      animation.add(false);
      checkProject(guard);
      if (!animations.includes(animation) || animation.name !== plan.name) {
        throw modelError("ANIMATION_ADD_FAILED", "\u539F\u751F\u52A8\u753B\u672A\u6309\u6307\u5B9A\u540D\u79F0\u52A0\u5165\u5DE5\u7A0B\u3002");
      }
      if (!undo.finishEdit("Generate YSM motion", { animations: [animation] })) {
        throw modelError("UNDO_COMMIT_FAILED", "Blockbench \u672A\u751F\u6210\u52A8\u753B\u64A4\u9500\u8BB0\u5F55\u3002");
      }
    } catch (error) {
      const position = animations.indexOf(animation);
      if (position !== -1) animations.splice(position, 1);
      undo.history.splice(0, undo.history.length, ...history);
      undo.index = index;
      project4.saved = saved;
      if (undo.current_save) undo.cancelEdit(false);
      throw error;
    }
    return animation.uuid;
  }
  function generate({ template, name: name2, boneMap, previewOnly = true, projectId, expectedRevision }) {
    if (!previewOnly && (!projectId || expectedRevision === void 0)) {
      throw modelError("PROJECT_GUARD_REQUIRED", "\u63D0\u4EA4\u9700\u8981 projectId \u548C expectedRevision\u3002");
    }
    const state = checkProject({ projectId, expectedRevision, modes: ["edit", "animate"] });
    const { length, rotations } = templates[template];
    const roles = Object.keys(rotations);
    const missing = roles.filter((role) => !boneMap[role]);
    if (missing.length) throw modelError("MISSING_MAPPING", "\u8BF7\u663E\u5F0F\u586B\u5199\u6A21\u677F\u6240\u9700\u9AA8\u540D\u3002", { missing });
    const { bones, issues } = resolveRoles(Object.fromEntries(roles.map((role) => [role, boneMap[role]])));
    if (issues.length) throw modelError(issues[0].code, "\u9AA8\u9ABC\u6620\u5C04\u4E0D\u53EF\u7528\u3002", issues);
    if (Animator.animations.some((item) => item.name.toLowerCase() === name2.toLowerCase())) {
      throw modelError("ANIMATION_EXISTS", "\u5DF2\u6709\u540C\u540D\u52A8\u753B\uFF0C\u8BF7\u4F7F\u7528\u65B0\u540D\u79F0\u3002", { name: name2 });
    }
    const tracks = Array.from(bones, ([bone, role]) => {
      for (let node = bone; node instanceof Group; node = node.parent) {
        if (node.locked) throw modelError("TARGET_LOCKED", `${node.name} \u5DF2\u9501\u5B9A\u3002`);
      }
      const values = rotations[role];
      return { role, uuid: bone.uuid, name: bone.name, frames: values.map((rotation, i) => ({
        time: length * i / (values.length - 1),
        rotation: [...rotation]
      })) };
    });
    const animation = { name: name2, template, length, loop: "loop", tracks };
    if (!previewOnly) animation.uuid = commit(animation, bones, state);
    return { ...projectState(), applied: !previewOnly, previewOnly, animation };
  }
  function rigTools(z) {
    const boneMap = z.object(Object.fromEntries(Object.keys(defaults).map((role) => [role, z.string().min(1).optional()]))).strict();
    return [
      {
        name: "audit_ysm_rig",
        description: "\u6309\u89D2\u8272\u6620\u5C04\u68C0\u67E5\u9AA8\u7EC4\u7F3A\u5931\u3001\u91CD\u540D\u53CA\u65CB\u8F6C\u540E\u67A2\u8F74\u504F\u79FB\u3002\u9ED8\u8BA4 Body/Head/LeftArm/RightArm/LeftLeg/RightLeg\uFF0C\u53EF\u8986\u76D6\u4E3A\u51C6\u786E\u7EC4\u540D\u6216 UUID\u3002",
        parameters: z.object({ ...projectParameters(z), boneMap: boneMap.optional(), tolerance: z.number().finite().nonnegative().optional() }),
        execute: audit
      },
      {
        name: "generate_ysm_motion",
        description: "\u751F\u6210\u72EC\u7ACB\u5FAA\u73AF\u52A8\u4F5C\uFF0C\u9ED8\u8BA4\u4EC5\u9884\u89C8\u65F6\u95F4\uFF08\u79D2\uFF09\u4E0E\u5C40\u90E8\u65CB\u8F6C\uFF08\u5EA6\uFF09\u3002idle \u663E\u5F0F\u6620\u5C04 body/head\uFF0Cwalk \u6620\u5C04 leftArm/rightArm/leftLeg/rightLeg\uFF0C\u4F7F\u7528\u7EC4\u540D\u6216 UUID\u3002\u63D0\u4EA4\u9700\u8981\u5DE5\u7A0B\u4FEE\u8BA2\u53F7\uFF0C\u4E0D\u8986\u76D6\u5DF2\u6709\u52A8\u4F5C\u3002",
        parameters: z.object({
          ...projectParameters(z),
          name: z.string().trim().min(1).max(128),
          template: z.enum(["idle", "walk"]),
          boneMap,
          previewOnly: z.boolean().default(true)
        }),
        execute: generate
      }
    ];
  }

  // src/forms.js
  var sides = [["west", "east"], ["down", "up"], ["north", "south"]];
  var limit = 256;
  function shell({ from, to, thickness, openFaces = [], name: name2 = "shell" }) {
    const low = from.slice(), high = to.slice(), plans = [];
    sides.forEach(([negative, positive2], axis) => {
      const innerLow = from[axis] + (openFaces.includes(negative) ? 0 : thickness);
      const innerHigh = to[axis] - (openFaces.includes(positive2) ? 0 : thickness);
      if (innerLow >= innerHigh) throw modelError("INVALID_SIZE", "\u6263\u9664\u58C1\u539A\u540E\u5404\u8F74\u90FD\u5FC5\u987B\u7559\u6709\u7A7A\u8154\u3002");
      if (!openFaces.includes(negative)) {
        const end = high.slice();
        end[axis] = innerLow;
        plans.push({ name: `${name2}_${negative}`, from: low.slice(), to: end });
      }
      if (!openFaces.includes(positive2)) {
        const start = low.slice();
        start[axis] = innerHigh;
        plans.push({ name: `${name2}_${positive2}`, from: start, to: high.slice() });
      }
      low[axis] = innerLow;
      high[axis] = innerHigh;
    });
    return plans;
  }
  function array2({ count, mode, step, center, axis = "y", name: name2 }, source) {
    let displacement;
    if (mode === "linear") {
      if (!step?.some(Boolean)) throw modelError("INVALID_STEP", "\u7EBF\u6027\u9635\u5217\u9700\u8981\u975E\u96F6 step\u3002");
      displacement = (i) => step.map((value) => value * i);
    } else {
      if (!center) throw modelError("INVALID_CENTER", "\u73AF\u5F62\u9635\u5217\u9700\u8981 center\u3002");
      const normal = new THREE.Vector3().setComponent("xyz".indexOf(axis), 1);
      const pivot = new THREE.Vector3(...source.origin);
      const offset = new THREE.Vector3(...source.from).lerp(new THREE.Vector3(...source.to), 0.5).sub(pivot).applyEuler(new THREE.Euler(...source.rotation.map(THREE.MathUtils.degToRad), globalThis.Format?.euler_order || "ZYX")).add(pivot).sub(new THREE.Vector3(...center));
      if (offset.clone().cross(normal).length() < 1e-8) throw modelError("INVALID_RADIUS", "\u539F\u4EF6\u4E2D\u5FC3\u4E0D\u80FD\u4F4D\u4E8E\u9635\u5217\u8F74\u4E0A\u3002");
      displacement = (i) => offset.clone().applyAxisAngle(normal, 2 * Math.PI * i / count).sub(offset).toArray();
    }
    return Array.from({ length: count - 1 }, (_, index) => {
      const delta = displacement(index + 1);
      const move = (point) => point.map((value, axis2) => value + delta[axis2]);
      const faces = Object.fromEntries(Object.entries(source.faces).map(([key, face]) => [key, {
        ...face.getUndoCopy?.() ?? face,
        texture: face.texture,
        uv: face.uv.slice()
      }]));
      return {
        name: `${name2 ?? source.name}_${index + 2}`,
        from: move(source.from),
        to: move(source.to),
        origin: move(source.origin),
        rotation: source.rotation.slice(),
        inflate: source.inflate,
        stretch: source.stretch?.slice(),
        rescale: source.rescale,
        faces,
        box_uv: source.box_uv,
        uv_offset: source.uv_offset?.slice(),
        mirror_uv: source.mirror_uv,
        autouv: 0,
        shade: source.shade,
        color: source.color,
        light_emission: source.light_emission,
        render_order: source.render_order
      };
    });
  }
  function relief({ grid, origin = [0, 0, 0], cellSize = 1, depth = 1, name: name2 = "relief" }) {
    const width = grid[0].length;
    if (grid.some((row) => row.length !== width)) throw modelError("INVALID_GRID", "\u77E9\u9635\u5404\u884C\u5FC5\u987B\u7B49\u957F\u3002");
    const plans = [];
    let previous = /* @__PURE__ */ new Map();
    for (const [y, row] of grid.entries()) {
      const current = /* @__PURE__ */ new Map();
      for (let x = 0; x < width; ) {
        const start = x, value = row[x++];
        while (row[x] === value) x++;
        if (!value) continue;
        const key = `${start}:${x}:${value}`;
        let plan = previous.get(key);
        if (!plan) {
          plan = {
            name: `${name2}_${plans.length + 1}`,
            color: value - 1,
            from: [origin[0] + start * cellSize, origin[1] + y * cellSize, origin[2]],
            to: [origin[0] + x * cellSize, 0, origin[2] + depth]
          };
          plans.push(plan);
        }
        plan.to[1] = origin[1] + (y + 1) * cellSize;
        current.set(key, plan);
      }
      previous = current;
    }
    return plans;
  }
  function generate2(type, args, build) {
    const { projectId, expectedRevision, previewOnly = true } = args;
    if (previewOnly === false && (!projectId || expectedRevision === void 0)) {
      throw modelError("PROJECT_GUARD_REQUIRED", "\u5199\u64CD\u4F5C\u9700\u8981 projectId \u548C expectedRevision\u3002");
    }
    const state = checkProject({ projectId, expectedRevision, modes: ["edit"] });
    const source = args.source ? resolveCube(args.source) : null;
    const parent = source ? source.parent : args.parent && args.parent !== "root" ? resolveNode(args.parent) : "root";
    if (parent !== "root" && !(parent instanceof Group && Group.all.includes(parent))) {
      throw modelError("INVALID_PARENT", "\u7236\u7EA7\u5FC5\u987B\u662F\u5F53\u524D\u5DE5\u7A0B\u7684\u9AA8\u9ABC\u6216 root\u3002");
    }
    for (let node = source ?? parent; node && node !== "root"; node = node.parent) {
      if (node.locked) throw modelError("TARGET_LOCKED", `${node.name} \u5DF2\u9501\u5B9A\u3002`);
    }
    const plans = build(args, source);
    if (!plans.length || plans.length > limit) throw modelError("INVALID_COUNT", `\u6BCF\u6B21\u5FC5\u987B\u65B0\u589E 1 \u5230 ${limit} \u4E2A\u65B9\u5757\u3002`);
    const detached = plans.map((spec) => {
      if (!source) {
        spec.origin = spec.from.map((value, axis) => (value + spec.to[axis]) / 2);
        spec.autouv = 0;
        spec.color ??= 0;
        if (spec.from.some((value, axis) => value >= spec.to[axis])) throw modelError("INVALID_SIZE", "\u65B9\u5757\u5C3A\u5BF8\u5FC5\u987B\u4E3A\u6B63\u3002");
      }
      if (![...spec.from, ...spec.to, ...spec.origin].every(Number.isFinite)) throw modelError("INVALID_SIZE", "\u5750\u6807\u5FC5\u987B\u662F\u6709\u9650\u6570\u503C\u3002");
      const cube = new Cube(spec);
      assertBounds(cube, spec.from, spec.to);
      return cube;
    });
    if (previewOnly === false) {
      runTransaction(type, { projectId: state.projectId, expectedRevision: state.revision, outliner: true, operation: { type, ...args } }, (tx) => {
        for (const cube of detached) {
          tx.createCube(cube, parent);
          assertBounds(cube, cube.from, cube.to);
        }
      });
    }
    const cubes = detached.map(({ name: name2, uuid, from, to, origin, rotation, color }) => ({
      name: name2,
      from: from.slice(),
      to: to.slice(),
      origin: origin.slice(),
      rotation: rotation.slice(),
      color,
      ...previewOnly ? {} : { uuid }
    }));
    return {
      ...checkProject(),
      previewOnly,
      applied: previewOnly === false,
      count: cubes.length,
      cubes,
      parent: parent.uuid ?? "root",
      texturePolicy: source ? "shared_source_uv" : "graybox_no_texture_write"
    };
  }
  function formTools(z) {
    const vector2 = z.array(z.number().finite()).length(3);
    const positive2 = z.number().finite().positive();
    const parent = z.string().min(1).optional();
    function tool(name2, description, fields2, build) {
      const parameters = z.object({
        ...projectParameters(z),
        name: z.string().min(1).max(100).optional(),
        previewOnly: z.boolean().default(true),
        ...fields2
      });
      return { name: name2, description, parameters, execute: (args) => generate2(name2, parameters.parse(args), build) };
    }
    return [
      tool(
        "create_hollow_shell",
        "\u6309\u7236\u7EA7\u6A21\u578B\u5750\u6807\u5206\u5272\u65E0\u4F53\u79EF\u91CD\u53E0\u7684\u7A7A\u5FC3\u957F\u65B9\u4F53\uFF0C\u53EF\u6307\u5B9A\u5F00\u53E3\u3002\u9ED8\u8BA4\u9884\u89C8\uFF1B\u7070\u6A21\uFF0C\u4E0D\u5206\u914D UV \u6216\u6539\u8D34\u56FE\u3002",
        { from: vector2, to: vector2, thickness: positive2, openFaces: z.array(z.enum(sides.flat())).max(6).optional(), parent },
        shell
      ),
      tool(
        "create_cube_array",
        "\u540C\u7236\u7EA7\u9635\u5217\uFF0Ccount \u542B\u539F\u4EF6\u3002linear \u6309 step \u5E73\u79FB\uFF1Bradial \u7ED5 center \u548C axis \u7B49\u5206\u6574\u5708\uFF0C\u4E0D\u6539\u53D8\u671D\u5411\u3002\u9ED8\u8BA4\u9884\u89C8\uFF1B\u5171\u4EAB\u539F\u4EF6 UV \u548C\u8D34\u56FE\uFF0C\u4E0D\u5199\u50CF\u7D20\u3002",
        {
          source: z.string().min(1),
          count: z.number().int().min(2).max(limit + 1),
          mode: z.enum(["linear", "radial"]),
          step: vector2.optional(),
          center: vector2.optional(),
          axis: z.enum(["x", "y", "z"]).optional()
        },
        array2
      ),
      tool(
        "create_grid_relief",
        "\u77E9\u9635\u4ECE\u5DE6\u4E0B\u6CBF +X\u3001+Y \u6392\u5217\uFF0C\u6CBF +Z \u6324\u51FA\u30020 \u7559\u7A7A\uFF0C1..8 \u4E3A\u7070\u6A21\u6807\u8BB0\u8272\uFF0C\u4E0D\u7ED8\u5236\u8D34\u56FE\u3002\u5408\u5E76\u540C\u8272\u8FDE\u7EED\u884C\u6BB5\u548C\u76F8\u90BB\u7B49\u5BBD\u540C\u4F4D\u7F6E\u884C\u6BB5\uFF0C\u6700\u591A\u65B0\u589E 256 \u5757\uFF0C\u9ED8\u8BA4\u9884\u89C8\u3002",
        {
          grid: z.array(z.array(z.number().int().min(0).max(8)).min(1).max(128)).min(1).max(128),
          origin: vector2.optional(),
          cellSize: positive2.optional(),
          depth: positive2.optional(),
          parent
        },
        relief
      )
    ];
  }

  // src/plugin.js
  var ID = "ysm_modeling";
  var VERSION2 = "0.4.0";
  var ledger = createWriteLedger();
  var registrationError;
  var lastToolError;
  var offlineTools = /* @__PURE__ */ new Set(["get_model_review", "ysm_modeling_status", "get_model_project_state", "modeling_record_get", "modeling_record_list", "modeling_record_export", "modeling_record_replay"]);
  var readOnlyTools = /* @__PURE__ */ new Set([
    "get_face_grid",
    "compare_model_reference",
    "get_model_review",
    "audit_ysm_rig",
    "inspect_gap_candidate",
    "ysm_modeling_status",
    "get_model_operation_status",
    "pick_geometry_from_preview",
    "preview_issue",
    "analyze_uv_style",
    "trace_cube_links",
    "get_model_project_state",
    "get_cube_geometry",
    "inspect_cube_relationships",
    "visualize_geometry",
    "preview_component",
    "preview_compare",
    "inspect_silhouette",
    "inspect_intersections",
    "inspect_z_fighting",
    "inspect_gaps",
    "analyze_uv_density",
    "inspect_uv_quality",
    "modeling_record_list",
    "modeling_record_get",
    "knowledge_search",
    "knowledge_get",
    "knowledge_preview"
  ]);
  var bridgeEntry;
  var cleanups = [];
  var disposers = [];
  var dialog;
  var actions = [];
  function pluginStatus() {
    const mcp = globalThis.MCP;
    const names = mcp?.listTools?.().filter((tool) => tool.plugin === ID).map((tool) => tool.name).sort() || [];
    let storagePermission = false;
    const warnings = [];
    try {
      ensureRecordingStorage();
      storagePermission = true;
    } catch (error) {
      warnings.push(error.message);
    }
    if (registrationError) warnings.push(registrationError);
    if (!names.length) warnings.push("\u8BF7\u68C0\u67E5 Blockbench MCP Server \u72B6\u6001\u5E76\u5237\u65B0\u5BA2\u6237\u7AEF\u5DE5\u5177\u5217\u8868\u3002");
    const state = projectState();
    return {
      pluginId: ID,
      pluginVersion: VERSION2,
      blockbenchVersion: Blockbench.version,
      mcpServerVersion: mcp?.version ?? null,
      registeredToolCount: names.length,
      registeredTools: names,
      queueState: names.length ? "registered" : registrationError ? "error" : "queued",
      ...state,
      projectName: globalThis.Project?.name ?? null,
      currentMode: state.mode,
      storagePermission,
      recordingAvailable: storagePermission,
      knowledgeAvailable: storagePermission,
      lastToolError,
      warnings
    };
  }
  function diagnosticsTools(z) {
    return [{ name: "ysm_modeling_status", description: "\u68C0\u67E5\u63D2\u4EF6\u548C\u5BBF\u4E3B\u7248\u672C\u3001\u771F\u5B9E\u6CE8\u518C\u5DE5\u5177\u3001\u5F53\u524D\u5DE5\u7A0B\u53CA\u5F55\u5236\u6743\u9650\u3002", parameters: z.object({}), execute: pluginStatus }, {
      name: "get_model_operation_status",
      description: "\u67E5\u8BE2\u5F53\u524D\u5DE5\u7A0B\u6700\u8FD1\u7684 operationId \u72B6\u6001\uFF0C\u65E0\u9700\u518D\u6B21\u63D0\u4EA4\u5199\u64CD\u4F5C\u3002",
      parameters: z.object({ projectId: z.string().min(1), operationId: z.string().min(1).max(128) }),
      execute: ledger.query
    }];
  }
  function createTools(z) {
    const tools = [
      ...diagnosticsTools(z),
      ...inspectionControlTools(z),
      ...stateTools(z),
      ...geometryTools(z),
      ...relationshipTools(z),
      ...gapTools(z),
      ...previewTools(z),
      ...traceTools(z),
      ...articulationTools(z),
      ...uvTools(z),
      ...modelingTools(z),
      ...recordingTools(z),
      ...knowledgeTools(z),
      ...facePaintTools(z),
      ...referenceTools(z),
      ...reviewTools(z),
      ...rigTools(z),
      ...formTools(z)
    ];
    return [...tools, ...batchTools(z, tools, {
      ...modelingPreparers,
      apply_gap_candidate: prepareGapCandidate,
      assign_uv_inherit_density(args) {
        if (args.previewOnly === true) throw modelError("PREVIEW_NOT_SUPPORTED_IN_BATCH", "\u6279\u91CF\u7F16\u8F91\u4F1A\u63D0\u4EA4 UV\u3002\u8BF7\u4F7F\u7528\u72EC\u7ACB\u5DE5\u5177\u9884\u89C8\u3002");
        return prepareUvAssignment(args);
      }
    })].map((tool) => ({ ...tool, parameters: protectSchema(z, { ...tool, parameters: inspectionSchema(z, tool) }) }));
  }
  function needsProject(name2) {
    return !offlineTools.has(name2) && (!name2.startsWith("knowledge_") || name2 === "knowledge_adapt");
  }
  function serializable(result) {
    return JSON.parse(JSON.stringify(result));
  }
  async function executeTool(tool, args, context2, { interactive = false } = {}) {
    try {
      const write = isModelWrite(tool.name, args || {});
      const state = write && interactive ? projectState() : null;
      const input = state ? { projectId: state.projectId, expectedRevision: state.revision, ...args } : args;
      if (!write && needsProject(tool.name)) checkProject(input);
      const parsed = tool.parameters.safeParse(input);
      if (!parsed.success) throw modelError("INVALID_PARAMETERS", "\u5DE5\u5177\u53C2\u6570\u65E0\u6548\u3002", parsed.error.issues);
      if (interactive && /^(modeling_record_|knowledge_)/.test(tool.name)) ensureRecordingStorage({ interactive });
      const run = async () => {
        const result = await runInspection(tool, parsed.data, context2);
        if (result?.ok === false) lastToolError = { tool: tool.name, code: result.code || "TOOL_FAILED", message: result.error };
        if (Array.isArray(result?.content)) return result;
        return serializable({ ...projectState(), ...result });
      };
      return write ? await ledger.execute(tool.name, parsed.data, run) : await run();
    } catch (error) {
      lastToolError = { tool: tool.name, code: error.code || "TOOL_FAILED", message: error.message || String(error) };
      return serializable({
        ok: false,
        code: lastToolError.code,
        error: lastToolError.message,
        ...projectState(),
        ...error.details ? { details: error.details } : {}
      });
    }
  }
  function disposeRegistrations() {
    for (const dispose of disposers.splice(0)) dispose();
  }
  function setupMcp() {
    const queue = globalThis.MCP_QUEUE ??= [];
    bridgeEntry = {
      plugin: ID,
      setup(mcp) {
        if (bridgeEntry !== this) return;
        disposeRegistrations();
        registrationError = void 0;
        try {
          for (const tool of createTools(mcp.z)) {
            const dispose = mcp.registerTool({
              name: tool.name,
              description: tool.description,
              parameters: tool.parameters,
              plugin: ID,
              annotations: { title: tool.title || tool.name, readOnlyHint: readOnlyTools.has(tool.name) },
              async execute(args, context2) {
                const result = await executeTool(tool, args, context2);
                if (Array.isArray(result.content)) return result;
                const response = mcp.createJsonResult(result);
                if (result.ok === false) response.isError = true;
                return response;
              }
            });
            if (typeof dispose === "function") disposers.push(dispose);
          }
        } catch (error) {
          disposeRegistrations();
          registrationError = error.message || String(error);
          console.error("[YSM \u5EFA\u6A21] MCP \u5DE5\u5177\u6CE8\u518C\u5931\u8D25", error);
          Blockbench.showQuickMessage("YSM MCP \u5DE5\u5177\u6CE8\u518C\u5931\u8D25\uFF0C\u8BF7\u67E5\u770B\u63A7\u5236\u53F0\u3002", 3500);
        }
      }
    };
    queue.push(bridgeEntry);
  }
  function disposeMcp() {
    const queue = globalThis.MCP_QUEUE;
    if (Array.isArray(queue)) {
      const index = queue.indexOf(bridgeEntry);
      if (index >= 0) queue.splice(index, 1);
    }
    bridgeEntry = void 0;
    disposeRegistrations();
  }
  var shortcuts = {
    set_model_reference: "\u8F7D\u5165\u53C2\u8003\u56FE",
    compare_model_reference: "\u5BF9\u6BD4\u53C2\u8003\u8F6E\u5ED3",
    clear_model_reference: "\u6E05\u9664\u53C2\u8003\u56FE",
    get_face_grid: "\u8BFB\u53D6\u9762\u50CF\u7D20",
    paint_face_grid: "\u6309\u77E9\u9635\u7ED8\u5236",
    shade_model_base: "\u5206\u7EA7\u660E\u6697",
    request_model_review: "\u8BF7\u4F5C\u8005\u5BA1\u56FE",
    get_model_review: "\u67E5\u770B\u4F5C\u8005\u610F\u89C1",
    inspect_gap_candidate: "\u5C55\u5F00\u8865\u5F62\u65B9\u6848",
    audit_ysm_rig: "\u68C0\u67E5\u9AA8\u67B6",
    generate_ysm_motion: "\u751F\u6210\u57FA\u7840\u52A8\u4F5C",
    create_hollow_shell: "\u7A7A\u5FC3\u7ED3\u6784",
    create_cube_array: "\u65B9\u5757\u9635\u5217",
    create_grid_relief: "\u77E9\u9635\u6D6E\u96D5",
    ysm_modeling_status: "\u68C0\u67E5\u63D2\u4EF6\u548C MCP \u72B6\u6001",
    get_cube_geometry: "\u67E5\u8BE2\u65B9\u5757\u51E0\u4F55",
    preview_component: "\u5C40\u90E8\u591A\u89D2\u5EA6\u9884\u89C8",
    inspect_cube_relationships: "\u68C0\u67E5\u65B9\u5757\u5173\u7CFB",
    fit_gap_cube: "\u9884\u89C8\u9576\u5D4C\u8865\u5757",
    trace_cube_links: "\u8BC6\u522B\u5171\u8FB9\u6811",
    rotate_linked_cubes: "\u8054\u52A8\u65CB\u8F6C\u5206\u652F",
    analyze_uv_density: "\u5206\u6790 UV \u5BC6\u5EA6",
    assign_uv_inherit_density: "\u9884\u89C8\u7EE7\u627F UV"
  };
  function suggestedArgs(name2) {
    const selected = (Cube.selected || []).map((cube) => cube.uuid);
    if (name2 === "generate_ysm_motion") return { name: "animation.main.ys_idle", template: "idle", boneMap: { body: "UpperBody", head: "Head" }, previewOnly: true };
    if (name2 === "set_model_reference") return { pickFile: true };
    if (name2 === "compare_model_reference") return { ...selected.length ? { targets: selected } : {}, view: "front" };
    if (name2 === "request_model_review") return { targets: selected, title: "\u9636\u6BB5\u5BA1\u67E5", question: "\u8F6E\u5ED3\u3001\u8272\u9636\u548C\u63A5\u7F1D\u662F\u5426\u9700\u8981\u8C03\u6574\uFF1F", views: ["front", "iso_front_right"] };
    if (name2 === "get_face_grid") return { target: selected[0], face: "north" };
    if (name2 === "paint_face_grid") return { target: selected[0], face: "north", rows: [".A.", "ABA"], palette: { A: "#FFD7AA", B: "#FFF9E8" }, visualize: true, previewOnly: true };
    if (name2 === "shade_model_base") return { targets: selected, levels: 4, strength: 0.25, previewOnly: true };
    if (name2 === "create_hollow_shell") return { from: [-4, 0, -4], to: [4, 8, 4], thickness: 1, openFaces: ["north"], previewOnly: true };
    if (name2 === "create_cube_array") return { source: selected[0], mode: "linear", count: 3, step: [3, 0, 0], previewOnly: true };
    if (name2 === "create_grid_relief") return { grid: [[0, 1, 0], [1, 2, 1], [0, 1, 0]], previewOnly: true };
    if (name2 === "get_cube_geometry") return { includeEdges: true, includeNormals: true, includeParentTransform: true };
    if (name2 === "preview_component") return { views: ["front", "left", "iso_front_left"], contextMode: "ghost", showPivot: true };
    if (name2 === "fit_gap_cube") return { sources: selected.slice(0, 2), previewOnly: true };
    if (name2 === "trace_cube_links") return { root: selected[0], targets: selected };
    if (name2 === "rotate_linked_cubes") return { links: [], hinge: selected[1], angle: 7.5, previewOnly: true, visualize: true };
    if (name2 === "inspect_silhouette") return { ...selected.length ? { ids: selected } : {}, limit: 20 };
    if (name2 === "inspect_cube_relationships") return { ids: selected, visualize: true };
    if (name2 === "assign_uv_inherit_density") return { targets: selected.slice(1), reference: selected[0], previewOnly: true };
    return {};
  }
  function gapControls(input, requestPreview) {
    const panel3 = document.createElement("fieldset");
    const title = document.createElement("legend");
    title.textContent = "\u81EA\u7531\u7AEF\u4E0E\u8865\u5757";
    const enableLabel = document.createElement("label");
    const enable = document.createElement("input");
    enable.type = "checkbox";
    enableLabel.append(enable, " \u4F7F\u7528\u6ED1\u5757\u8986\u76D6 JSON \u5BF9\u5E94\u53C2\u6570");
    const intent = document.createElement("select");
    intent.setAttribute("aria-label", "\u8865\u5F62\u610F\u56FE");
    for (const [value, text] of [["", "\u81EA\u52A8"], ["raised_pleat", "\u5916\u63D0\u4EAE\u8936"], ["inset_join", "\u5185\u6C89\u6536\u53E3"]]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      intent.append(option);
    }
    panel3.append(title, enableLabel, document.createElement("br"), "\u8865\u5F62\u610F\u56FE ", intent);
    const controls = [
      ["\u5DE6\u4FA7\u7F29\u77ED", 0, 2, 0.01, 0],
      ["\u53F3\u4FA7\u7F29\u77ED", 0, 2, 0.01, 0],
      ["\u8865\u5757\u539A\u5EA6", 0.01, 2, 0.01, 0.3],
      ["\u8868\u9762\u5185\u7F29", 0, 0.3, 5e-3, 5e-3],
      ["\u7ED5\u7236\u7EA7 Y \u65CB\u8F6C\uFF08\u53EF\u9009\u89D2\u5EA6\uFF09", -180, 180, 1, 0],
      ["\u6700\u5C0F\u504F\u79FB", 0, 0.5, 5e-3, 5e-3],
      ["\u6700\u5927\u504F\u79FB", 0, 0.5, 5e-3, 0.015]
    ];
    let timer;
    const rotationLabel = document.createElement("label");
    const rotation = document.createElement("input");
    rotation.type = "checkbox";
    rotationLabel.append(rotation, " \u4F7F\u7528\u6307\u5B9A\u53D6\u5411");
    panel3.append(document.createElement("br"), rotationLabel);
    const sliders = controls.map(([name2, min, max, step, value]) => {
      const label = document.createElement("label");
      const slider = document.createElement("input");
      Object.assign(slider, { type: "range", min, max, step, value });
      const output = document.createElement("output");
      output.value = value;
      slider.addEventListener("input", () => {
        output.value = slider.value;
        update2();
      });
      label.append(`${name2} `, slider, output);
      panel3.append(document.createElement("br"), label);
      return slider;
    });
    function update2() {
      if (!enable.checked) return;
      let args;
      try {
        args = JSON.parse(input.value);
      } catch {
        return;
      }
      if (!Array.isArray(args?.sources) || args.sources.length !== 2) return;
      const [left, right, thickness, inset, yaw, low, high] = sliders.map((slider) => Number(slider.value));
      Object.assign(args, {
        previewOnly: true,
        allowSourceResize: true,
        trimAmounts: [left, right],
        maxTrim: Math.max(0.5, left, right),
        preferredThickness: thickness,
        targetInset: inset
      });
      if (intent.value) {
        args.intent = intent.value;
        args.offsetRange = [low, high];
        args.candidateCount ??= 3;
        delete args.targetInset;
      } else {
        delete args.intent;
        delete args.offsetRange;
      }
      if (rotation.checked) args.candidateRotation = [0, yaw, 0];
      else delete args.candidateRotation;
      input.value = JSON.stringify(args, null, 2);
      input.dispatchEvent(new Event("input"));
      clearTimeout(timer);
      const snapshot2 = input.value;
      timer = setTimeout(() => {
        if (enable.checked && input.value === snapshot2) requestPreview();
      }, 350);
    }
    panel3.append(document.createElement("br"), "\u5916\u51F8\u4E0A\u9650\u9ED8\u8BA4 0.02\uFF1B\u504F\u79FB\u8303\u56F4\u4E0D\u4F1A\u653E\u5BBD\u4E0A\u9650\u3002");
    function toggleIntent() {
      sliders[3].disabled = Boolean(intent.value);
      sliders[5].disabled = sliders[6].disabled = !intent.value;
    }
    toggleIntent();
    intent.addEventListener("change", toggleIntent);
    panel3.addEventListener("change", update2);
    return { panel: panel3, cancel: () => clearTimeout(timer) };
  }
  function showToolbox(initialTool) {
    dialog?.hide();
    const tools = createTools(external_exports);
    const panel3 = document.createElement("div");
    const select = document.createElement("select");
    for (const tool of tools) {
      const option = document.createElement("option");
      option.value = tool.name;
      option.textContent = shortcuts[tool.name] ? `${shortcuts[tool.name]} \xB7 ${tool.name}` : tool.name;
      select.append(option);
    }
    select.value = initialTool || "preview_component";
    const description = document.createElement("p");
    const input = document.createElement("textarea");
    input.rows = 6;
    input.style.width = "100%";
    input.setAttribute("aria-label", "\u5DE5\u5177\u53C2\u6570 JSON");
    const output = document.createElement("div");
    output.setAttribute("aria-live", "polite");
    const statusLine = document.createElement("p");
    const updateStatusLine = () => {
      const status = pluginStatus();
      statusLine.textContent = `v${status.pluginVersion} \xB7 MCP ${status.registeredToolCount} \u9879 \xB7 ${Project?.name || "\u672A\u6253\u5F00\u5DE5\u7A0B"} \xB7 \u672C\u5730\u5B58\u50A8${status.storagePermission ? "\u53EF\u7528" : "\u5F85\u6388\u6743"}`;
    };
    let submit;
    let generation = 0;
    const gap = gapControls(input, () => {
      if (select.value === "fit_gap_cube") submit?.();
    });
    const change = () => {
      generation++;
      const tool = tools.find((item) => item.name === select.value);
      description.textContent = tool.description;
      gap.cancel();
      gap.panel.hidden = tool.name !== "fit_gap_cube";
      updateStatusLine();
      input.value = JSON.stringify(suggestedArgs(tool.name), null, 2);
      output.replaceChildren();
    };
    input.addEventListener("input", () => {
      generation++;
      gap.cancel();
      output.replaceChildren();
    });
    select.addEventListener("change", change);
    change();
    panel3.append(statusLine, select, description, gap.panel, input, output);
    function appendImage(content2) {
      if (content2.mimeType !== "image/png" && content2.mimeType !== "image/jpeg") return;
      const image = document.createElement("img");
      image.alt = "\u6A21\u578B\u9884\u89C8";
      if (select.value === "paint_face_grid") {
        image.alt = output.querySelector("img") ? "\u7ED8\u5236\u540E" : "\u7ED8\u5236\u524D";
        image.style.cssText = "width:38%;max-height:220px;object-fit:contain;image-rendering:pixelated;vertical-align:middle";
        output.append(image.alt);
      }
      image.style.maxWidth = "100%";
      image.src = `data:${content2.mimeType};base64,${content2.data}`;
      output.append(image);
    }
    async function showResult(result, request) {
      const content2 = result.content || [];
      for (const item of content2) {
        if (item.type === "image") appendImage(item);
      }
      let data = result.structuredContent || result;
      if (content2.length && !result.structuredContent) {
        const text = content2.find((item) => item.type === "text")?.text || "";
        try {
          data = JSON.parse(text);
        } catch {
          data = { message: text };
        }
      }
      function nextStep(label, toolName2, args) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", () => {
          select.value = toolName2;
          change();
          input.value = JSON.stringify(args, null, 2);
        });
        output.append(button);
      }
      const toolName = select.value;
      if (toolName === "set_model_reference" && data.referenceId) {
        nextStep("\u8F7D\u5165\u8F6E\u5ED3\u5BF9\u6BD4\u53C2\u6570", "compare_model_reference", { ...suggestedArgs("compare_model_reference"), referenceId: data.referenceId });
      }
      if (toolName === "request_model_review" && data.id) nextStep("\u8F7D\u5165\u53CD\u9988\u67E5\u8BE2", "get_model_review", { id: data.id });
      if (toolName === "get_face_grid" && data.textureVersion) {
        nextStep("\u7F16\u8F91\u6B64\u9762\u77E9\u9635", "paint_face_grid", {
          target: data.cubeId,
          face: data.face,
          rows: data.rows,
          palette: data.palette,
          previewOnly: true,
          visualize: true,
          projectId: data.projectId,
          expectedRevision: data.revision,
          expectedTextureVersion: data.textureVersion
        });
      }
      const paintPreview = ["paint_face_grid", "shade_model_base"].includes(toolName) && data.textureVersion && data.changedPixels > 0;
      const buildPreview = ["create_hollow_shell", "create_cube_array", "create_grid_relief", "generate_ysm_motion"].includes(toolName) && data.previewOnly;
      if (request && (paintPreview || buildPreview) && data.applied === false && data.projectId && data.revision != null) {
        const apply = document.createElement("button");
        apply.type = "button";
        apply.textContent = paintPreview ? `\u5199\u5165 ${data.changedPixels} \u4E2A\u7EB9\u7D20` : data.animation ? `\u65B0\u5EFA\u52A8\u4F5C ${data.animation.name}` : `\u65B0\u5EFA ${data.count} \u4E2A\u65B9\u5757`;
        apply.addEventListener("click", () => run({
          ...request,
          previewOnly: false,
          projectId: data.projectId,
          expectedRevision: data.revision,
          ...paintPreview && { expectedTextureVersion: data.textureVersion }
        }));
        output.append(apply);
      }
      if (select.value === "fit_gap_cube" && !data.applied) {
        for (const [index, candidate] of (data.candidates || []).entries()) {
          const candidateId = candidate.candidateId || candidate.id;
          if (!candidateId || candidate.eligible === false || candidate.acceptable === false || candidate.hardConstraintsSatisfied === false) continue;
          const button = document.createElement("button");
          const offset = candidate.actualOffset == null ? "" : ` \xB7 \u504F\u79FB ${candidate.actualOffset}`;
          button.textContent = `\u5E94\u7528\u5019\u9009 ${index + 1} \xB7 ${candidate.strategy}${offset}`;
          button.addEventListener("click", async () => {
            button.disabled = true;
            const tool = tools.find((item) => item.name === "apply_gap_candidate");
            output.replaceChildren();
            await showResult(await executeTool(tool, { candidateId, projectId: data.projectId, expectedRevision: data.revision }));
          });
          const row = document.createElement("div");
          row.append(button, ` \u8986\u76D6 ${(candidate.gapCoverage * 100).toFixed(1)}% \xB7 \u6700\u5927\u5916\u51F8 ${candidate.maxExternalProtrusion}`);
          output.append(row);
          if (!data.preview) nextStep(`\u5C55\u5F00\u5019\u9009 ${index + 1}`, "inspect_gap_candidate", { candidateId });
        }
      }
      if (toolName === "inspect_gap_candidate" && data.candidate?.eligible && content2.some((item) => item.type === "image")) {
        nextStep("\u8F7D\u5165\u6B64\u5019\u9009\u63D0\u4EA4\u53C2\u6570", "apply_gap_candidate", {
          candidateId: data.candidate.candidateId,
          projectId: data.projectId,
          expectedRevision: data.revision
        });
      }
      if (select.value === "trace_cube_links" && data.ready) {
        const hinge = document.createElement("select");
        hinge.setAttribute("aria-label", "\u8054\u52A8\u5206\u652F\u8D77\u70B9");
        const names = new Map(Cube.all.map((cube) => [cube.uuid, cube.name]));
        const edges = data.links ?? request.targets.map((id) => Cube.all.find((c) => c.uuid === id || c.name === id)?.uuid).filter((id) => id && id !== data.root).map((child) => ({ child }));
        for (const { child, parentEdge } of edges) {
          const option = document.createElement("option");
          option.value = child;
          option.textContent = `${names.get(child)} \xB7 ${child.slice(0, 8)}${parentEdge ? ` \xB7 \u7236\u8FB9 ${parentEdge}` : ""}`;
          hinge.append(option);
        }
        const next = document.createElement("button");
        next.textContent = "\u8F7D\u5165\u5206\u652F\u65CB\u8F6C\u53C2\u6570";
        next.addEventListener("click", () => {
          select.value = "rotate_linked_cubes";
          change();
          input.value = JSON.stringify({
            links: data.links,
            linkTreeId: data.linkTreeId,
            hinge: hinge.value,
            tolerance: data.tolerance,
            angle: 7.5,
            previewOnly: true,
            visualize: true,
            projectId: data.projectId,
            expectedRevision: data.revision
          }, null, 2);
        });
        output.append(hinge, next);
      }
      if (select.value === "rotate_linked_cubes" && data.previewOnly && request && data.projectId && data.revision != null) {
        const apply = document.createElement("button");
        apply.textContent = `\u5E94\u7528\u5DF2\u9884\u89C8\u7684\u65CB\u8F6C ${request.angle}\xB0`;
        apply.addEventListener("click", () => {
          run({
            ...request,
            previewOnly: false,
            visualize: false,
            projectId: data.projectId,
            expectedRevision: data.revision
          });
        });
        output.append(apply);
      }
      if (select.value.startsWith("inspect_") && Array.isArray(data.issues)) {
        const issueTool = tools.find((item) => item.name === "preview_issue");
        const list = document.createElement("ul");
        const filters = document.createElement("div");
        const severity = document.createElement("select");
        const bone = document.createElement("select");
        const types = document.createElement("select");
        for (const [select2, label] of [[severity, "\u4E25\u91CD\u5EA6"], [bone, "\u9AA8\u9ABC"], [types, "\u95EE\u9898\u7C7B\u578B"]]) {
          select2.setAttribute("aria-label", label);
          filters.append(document.createTextNode(`${label} `), select2, document.createTextNode(" "));
        }
        const ranks = { error: 3, warning: 2, info: 1 };
        const issues = data.issues.filter((issue) => issue.issueId).sort((a, b) => (ranks[b.severity] || 0) - (ranks[a.severity] || 0));
        const groups = new Map((Cube.all || []).map((cube) => [cube.uuid, cube.parent?.name ?? "\u6839\u7EA7"]));
        const addOptions = (select2, values) => {
          for (const value of ["", ...new Set(values.filter(Boolean))]) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value || "\u5168\u90E8";
            select2.append(option);
          }
        };
        addOptions(severity, issues.map((issue) => issue.severity));
        addOptions(types, issues.map((issue) => issue.type));
        addOptions(bone, issues.flatMap((issue) => (issue.cubeIds || []).map((id) => groups.get(id))));
        const rows = [];
        for (const issue of issues) {
          const row = document.createElement("li");
          const button = document.createElement("button");
          button.textContent = `${issue.severity} \xB7 ${issue.type} \xB7 \u5C40\u90E8\u7279\u5199`;
          button.addEventListener("click", async () => {
            if (!issueTool || busy) return;
            button.disabled = true;
            try {
              const zoom = await executeTool(issueTool, { issueId: issue.issueId });
              const image = zoom.content?.find((item) => item.type === "image");
              if (image) appendImage(image);
              else output.append(document.createTextNode(zoom.error || "\u8BE5\u95EE\u9898\u6CA1\u6709\u53EF\u7528\u7279\u5199\u3002"));
            } finally {
              button.disabled = false;
            }
          });
          row.append(button);
          rows.push({ row, issue });
          list.append(row);
        }
        const filter = () => {
          for (const { row, issue } of rows) {
            row.hidden = Boolean(severity.value && severity.value !== issue.severity || types.value && types.value !== issue.type || bone.value && !issue.cubeIds?.some((id) => groups.get(id) === bone.value));
          }
        };
        filters.addEventListener("change", filter);
        if (list.childElementCount) output.append(filters, list);
      }
      updateStatusLine();
      const details = document.createElement("pre");
      details.style.whiteSpace = "pre-wrap";
      details.style.maxHeight = "15em";
      details.style.overflow = "auto";
      details.textContent = JSON.stringify(data, null, 2);
      output.append(details);
    }
    let busy = false;
    submit = () => {
      if (dialog !== box || busy) return false;
      let args;
      try {
        args = JSON.parse(input.value);
      } catch {
        output.textContent = "\u53C2\u6570\u4E0D\u662F\u6709\u6548\u7684 JSON \u5BF9\u8C61\u3002";
        return false;
      }
      return run(args);
    };
    function run(args) {
      if (dialog !== box || busy) return false;
      if (!args || typeof args !== "object" || Array.isArray(args)) {
        output.textContent = "\u8BF7\u586B\u5199 JSON \u5BF9\u8C61\u3002";
        return false;
      }
      gap.cancel();
      const ticket = ++generation;
      output.textContent = "\u6B63\u5728\u6267\u884C\u2026";
      busy = true;
      executeTool(tools.find((item) => item.name === select.value), args, void 0, { interactive: true }).then((result) => {
        if (dialog !== box || ticket !== generation) return;
        output.replaceChildren();
        return showResult(result, args);
      }).finally(() => {
        busy = false;
      });
      return false;
    }
    const box = new Dialog(`${ID}_tools`, {
      title: "YSM \u5EFA\u6A21\u5DE5\u5177",
      width: 630,
      lines: [],
      confirmText: "\u6267\u884C",
      cancelText: "\u5173\u95ED",
      onOpen() {
        box.object?.querySelector(".dialog_content")?.replaceChildren(panel3);
      },
      onConfirm: submit,
      onCancel() {
        gap.cancel();
        if (dialog === box) dialog = void 0;
      }
    });
    dialog = box;
    box.show();
    const content = box.object?.querySelector(".dialog_content");
    if (content && !content.contains(panel3)) content.replaceChildren(panel3);
  }
  function addAction(id, name2, icon, click) {
    const action = new Action(`${ID}_${id}`, { name: name2, icon, click });
    actions.push(action);
    MenuBar.addAction(action, "tools");
  }
  var host = typeof BBPlugin !== "undefined" ? BBPlugin : Plugin;
  host.register(ID, {
    title: "YSM \u5EFA\u6A21\u52A9\u624B",
    author: "Lyingice",
    version: VERSION2,
    min_version: "5.2.0",
    variant: "desktop",
    icon: "view_in_ar",
    description: "\u67E5\u8BE2\u4E16\u754C\u51E0\u4F55\u3001\u9884\u89C8\u5C40\u90E8\u7ED3\u6784\u3001\u9576\u5D4C\u8865\u5757\u4E0E\u5F55\u5236\u53EF\u56DE\u653E\u7684\u5EFA\u6A21\u6559\u5B66\u3002",
    onload() {
      cleanups.push(installProjectState(), installRecording());
      for (const event of ["unselect_project", "select_project", "close_project", "undo", "redo"]) {
        Blockbench.on(event, resetLinkCache);
        cleanups.push(() => Blockbench.removeListener(event, resetLinkCache));
      }
      setupMcp();
      addAction("status", "YSM \u63D2\u4EF6\u72B6\u6001", "info", () => showToolbox("ysm_modeling_status"));
      addAction("toolbox", "YSM \u5EFA\u6A21\u5DE5\u5177", "view_in_ar", () => showToolbox());
      addAction("preview", "YSM \u5C40\u90E8\u9884\u89C8", "visibility", () => showToolbox("preview_component"));
      addAction("links", "YSM \u5171\u8FB9\u8054\u52A8", "link", () => showToolbox("trace_cube_links"));
      addAction("fit", "YSM \u9576\u5D4C\u8865\u5757", "extension", () => showToolbox("fit_gap_cube"));
      addAction("inspect", "YSM \u6A21\u578B\u68C0\u67E5", "find_in_page", () => showToolbox("inspect_silhouette"));
      addAction("reference", "YSM \u53C2\u8003\u56FE\u5BF9\u7167", "compare", () => showToolbox("set_model_reference"));
      addAction("paint", "YSM \u9762\u50CF\u7D20\u7ED8\u5236", "palette", () => showToolbox("get_face_grid"));
      addAction("recording", "YSM \u5EFA\u6A21\u6559\u5B66\u5F55\u5236", "fiber_manual_record", showRecordingPanel);
    },
    onunload() {
      disposeMcp();
      ledger.clear();
      cancelAllInspections();
      for (const dispose of cleanups.splice(0).reverse()) dispose?.();
      for (const action of actions.splice(0)) action.delete();
      dialog?.hide();
      dialog = void 0;
      resetReviews();
      resetReferences();
      resetLinkCache();
      resetGapCandidates();
      resetPreviews();
    }
  });
})();
