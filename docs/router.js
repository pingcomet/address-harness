var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};

// node_modules/@stellar/js-xdr/dist/js-xdr.mjs
function paddingLength(length) {
  return (4 - length % 4) % 4;
}
function isPlainObject(value) {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function assertLength(value, name) {
  if (!Number.isInteger(value) || value < 0 || value > 4294967295) {
    throw new XdrError(`${name}: expected uint32 length`);
  }
}
function assertIntRange(value, min, max, path) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new XdrError(`${path}: expected integer in range ${min}..${max}`);
  }
}
function assertBigIntRange(value, min, max, path) {
  if (typeof value !== "bigint" || value < min || value > max) {
    throw new XdrError(`${path}: expected bigint in range ${min}..${max}`);
  }
}
function assertUint8Array(value, path) {
  if (!(value instanceof Uint8Array)) {
    throw new XdrError(`${path}: expected Uint8Array`);
  }
  try {
    Uint8Array.prototype.at.call(value, 0);
  } catch {
    throw new XdrError(`${path}: Uint8Array is detached or out of bounds`);
  }
}
function assertArray(value, path) {
  if (!Array.isArray(value)) {
    throw new XdrError(`${path}: expected array`);
  }
}
function array(element, maxLength) {
  return new ArrayType(element, maxLength);
}
function readArray(reader, length, element, path) {
  const values = [];
  for (let i = 0; i < length; i += 1) {
    const before = reader.offset;
    const value = element._read(reader, `${path}[${i}]`);
    if (reader.offset === before) {
      throw new XdrError(
        `${path}[${i}]: element type '${element.name ?? element.kind}' consumed no input; an array element must encode to at least one byte`
      );
    }
    values.push(value);
  }
  return values;
}
function writeArray(values, writer, element, path) {
  let i = 0;
  for (const value of values) {
    const before = writer.offset;
    element._write(value, writer, `${path}[${i}]`);
    if (writer.offset === before) {
      throw new XdrError(
        `${path}[${i}]: element type '${element.name ?? element.kind}' encoded to zero bytes; an array element must encode to at least one byte`
      );
    }
    i += 1;
  }
}
function bool() {
  return BOOL_TYPE;
}
function enumType(name, values) {
  for (const memberName of Object.getOwnPropertyNames(values)) {
    if (RESERVED_ENUM_MEMBER_NAMES.has(memberName)) {
      throw new XdrError(
        `${name}: enum member name ${memberName} collides with reserved property`
      );
    }
  }
  const schema = new EnumType(name, values);
  return Object.assign(schema, values);
}
function int32() {
  return new IntType();
}
function int64() {
  return new HyperType();
}
function lazy(getSchema) {
  return new LazyType(() => getSchema());
}
function opaque(length, name) {
  return new OpaqueType(length, name);
}
function option(element) {
  if (element.kind === "option") {
    throw new XdrError(
      "option: cannot nest option directly inside option, since an absent outer option and a present-but-absent inner one are both `null`; wrap the inner option in a single-field struct instead"
    );
  }
  return new OptionType(element);
}
function string_(maxLength) {
  return new StringType(maxLength);
}
function struct(name, fields) {
  return new StructType(name, fields);
}
function uint32() {
  return new UIntType();
}
function uint64() {
  return new UHyperType();
}
function field(name, schema) {
  return { kind: "field", name, schema };
}
function case_(name, discriminant, arm) {
  return { name, discriminant, arm };
}
function union(name, options) {
  const switchKey = options.switchKey ?? "type";
  return new UnionType(
    name,
    options.switchOn,
    options.cases,
    options.defaultArm,
    switchKey
  );
}
function readUnionArm(discriminant, arm, switchKey, reader, path) {
  const result = {};
  result[switchKey] = discriminant;
  if (isFieldArm(arm)) {
    result[arm.name] = arm.schema._read(reader, `${path}.${arm.name}`);
    return result;
  }
  arm._read(reader, path);
  return result;
}
function writeUnionArm(value, arm, writer, path) {
  if (isFieldArm(arm)) {
    if (!Object.prototype.hasOwnProperty.call(value, arm.name)) {
      throw new XdrError(`${path}.${arm.name}: missing union arm payload`);
    }
    arm.schema._write(value[arm.name], writer, `${path}.${arm.name}`);
    return;
  }
  arm._write(void 0, writer, path);
}
function assertArmPayloadName(unionName, caseName, arm, switchKey) {
  if (isFieldArm(arm) && arm.name === switchKey) {
    throw new XdrError(
      `${unionName}.${caseName}: union arm payload field must not be named ${switchKey}`
    );
  }
  if (isFieldArm(arm) && arm.name === "__proto__") {
    throw new XdrError(
      `${unionName}.${caseName}: union arm payload field name '__proto__' is not allowed`
    );
  }
}
function isFieldArm(arm) {
  return "schema" in arm;
}
function varOpaque(maxLength, name) {
  return new VarOpaqueType(maxLength, name);
}
function void_() {
  return new VoidType();
}
var BRAND, XdrError, DEFAULT_MAX_DEPTH, Reader, INITIAL_BUFFER_SIZE, Writer, UNBOUNDED_MAX_LENGTH, BaseType, ArrayType, BoolType, BOOL_TYPE, RESERVED_ENUM_MEMBER_NAMES, EnumType, IntType, HyperType, LazyType, OpaqueType, OptionType, StringType, StructType, UIntType, UHyperType, DEFAULT_CASE_NAME, UnionType, VarOpaqueType, VoidType;
var init_js_xdr = __esm({
  "node_modules/@stellar/js-xdr/dist/js-xdr.mjs"() {
    BRAND = "XdrError";
    XdrError = class extends Error {
      constructor(message) {
        super(message);
        this.name = BRAND;
      }
      /**
       * Brand-based `instanceof` so the check keeps working when the ESM and CJS
       * builds of this package coexist in one dependency graph (each build has its
       * own class identity, so a reference-equality `instanceof` would fail).
       */
      static [Symbol.hasInstance](value) {
        return value instanceof Error && value.name === BRAND;
      }
    };
    DEFAULT_MAX_DEPTH = 1500;
    Reader = class {
      #offset = 0;
      #depth = 0;
      #maxDepth;
      /**
       * One view over the whole input, reused by every scalar read. Building a
       * fresh `DataView` per read (over a fresh `slice()` of the bytes) costs two
       * allocations per integer, which dominates decoding for union- and
       * struct-heavy schemas like Stellar's.
       */
      #view;
      /**
       * Input length, snapshot from the view. Bounds checks must use this rather
       * than the live `bytes.length`: over a resizable ArrayBuffer the two can
       * disagree after a resize, and a check that passes against bytes the view
       * cannot see turns into a raw RangeError from the scalar read.
       */
      #length;
      bytes;
      constructor(bytes, maxDepth = DEFAULT_MAX_DEPTH) {
        if (maxDepth < 0 || !Number.isInteger(maxDepth)) {
          throw new XdrError(`invalid maxDepth ${maxDepth}`);
        }
        this.#maxDepth = maxDepth;
        if (!ArrayBuffer.isView(bytes) || bytes.BYTES_PER_ELEMENT !== 1) {
          throw new TypeError("Reader expects a Uint8Array");
        }
        this.bytes = Object.getPrototypeOf(bytes) === Uint8Array.prototype ? bytes : bytes.byteLength === 0 ? new Uint8Array(0) : new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        this.#view = this.bytes.buffer?.detached ? new DataView(new ArrayBuffer(0)) : new DataView(
          this.bytes.buffer,
          this.bytes.byteOffset,
          this.bytes.byteLength
        );
        this.#length = this.#view.byteLength;
      }
      /**
       * Reserve `size` bytes for an in-place scalar read and return the offset to
       * read them from.
       */
      #takeScalar(size, path) {
        if (this.remaining < size) {
          throw new XdrError(
            `${path}: incomplete XDR data at offset ${this.#offset}, expected ${size} byte(s)`
          );
        }
        const at = this.#offset;
        this.#offset += size;
        return at;
      }
      get offset() {
        return this.#offset;
      }
      get remaining() {
        return this.#length - this.#offset;
      }
      enter(path) {
        this.#depth += 1;
        if (this.#depth > this.#maxDepth) {
          this.#depth -= 1;
          throw new XdrError(
            `${path}: max recursion depth ${this.#maxDepth} exceeded`
          );
        }
      }
      exit() {
        this.#depth -= 1;
      }
      done(path) {
        if (this.remaining !== 0) {
          throw new XdrError(
            `${path}: trailing ${this.remaining} byte(s) after XDR value`
          );
        }
      }
      readBytes(length, path) {
        if (length < 0 || !Number.isInteger(length)) {
          throw new XdrError(`${path}: invalid byte length ${length}`);
        }
        if (this.remaining < length) {
          throw new XdrError(
            `${path}: incomplete XDR data at offset ${this.#offset}, expected ${length} byte(s)`
          );
        }
        const result = this.bytes.slice(this.#offset, this.#offset + length);
        if (result.length !== length) {
          throw new XdrError(`${path}: input shrank during decode`);
        }
        this.#offset += length;
        return result;
      }
      skipPadding(length, path) {
        if (length < 0 || !Number.isInteger(length)) {
          throw new XdrError(`${path}: invalid byte length ${length}`);
        }
        const padding = paddingLength(length);
        if (padding === 0) {
          return;
        }
        const at = this.#takeScalar(padding, path);
        for (let i = 0; i < padding; i++) {
          if (this.bytes[at + i] !== 0) {
            this.#offset = at;
            throw new XdrError(`${path}: non-zero XDR padding`);
          }
        }
      }
      readInt32(path) {
        return this.#view.getInt32(this.#takeScalar(4, path), false);
      }
      readUint32(path) {
        return this.#view.getUint32(this.#takeScalar(4, path), false);
      }
      readBigInt64(path) {
        return this.#view.getBigInt64(this.#takeScalar(8, path), false);
      }
      readBigUint64(path) {
        return this.#view.getBigUint64(this.#takeScalar(8, path), false);
      }
      readFloat32(path) {
        return this.#view.getFloat32(this.#takeScalar(4, path), false);
      }
      readFloat64(path) {
        return this.#view.getFloat64(this.#takeScalar(8, path), false);
      }
    };
    INITIAL_BUFFER_SIZE = 8192;
    Writer = class {
      #buffer = new Uint8Array(INITIAL_BUFFER_SIZE);
      /**
       * View over `#buffer`, reused by every scalar write and rebuilt only when
       * the buffer grows. Writing through a per-call `Uint8Array` + `DataView`
       * pair costs two allocations and a copy per integer.
       */
      #view = new DataView(this.#buffer.buffer);
      #offset = 0;
      #depth = 0;
      #maxDepth;
      constructor(maxDepth = DEFAULT_MAX_DEPTH) {
        if (maxDepth < 0 || !Number.isInteger(maxDepth)) {
          throw new XdrError(`invalid maxDepth ${maxDepth}`);
        }
        this.#maxDepth = maxDepth;
      }
      get offset() {
        return this.#offset;
      }
      enter(path) {
        this.#depth += 1;
        if (this.#depth > this.#maxDepth) {
          this.#depth -= 1;
          throw new XdrError(
            `${path}: max recursion depth ${this.#maxDepth} exceeded`
          );
        }
      }
      exit() {
        this.#depth -= 1;
      }
      writeBytes(bytes) {
        this.#ensureCapacity(bytes.length);
        this.#buffer.set(bytes, this.#offset);
        this.#offset += bytes.length;
      }
      writePadding(length) {
        const padding = paddingLength(length);
        if (padding > 0) {
          this.#ensureCapacity(padding);
          this.#buffer.fill(0, this.#offset, this.#offset + padding);
          this.#offset += padding;
        }
      }
      writeInt32(value) {
        const offset = this.#prepareScalar(4);
        this.#view.setInt32(offset, value, false);
        this.#offset += 4;
      }
      writeUint32(value) {
        const offset = this.#prepareScalar(4);
        this.#view.setUint32(offset, value, false);
        this.#offset += 4;
      }
      writeBigInt64(value) {
        const offset = this.#prepareScalar(8);
        this.#view.setBigInt64(offset, value, false);
        this.#offset += 8;
      }
      writeBigUint64(value) {
        const offset = this.#prepareScalar(8);
        this.#view.setBigUint64(offset, value, false);
        this.#offset += 8;
      }
      writeFloat32(value) {
        const offset = this.#prepareScalar(4);
        this.#view.setFloat32(offset, value, false);
        this.#offset += 4;
      }
      writeFloat64(value) {
        const offset = this.#prepareScalar(8);
        this.#view.setFloat64(offset, value, false);
        this.#offset += 8;
      }
      /**
       * Ensure a scalar fits and return its starting offset without advancing.
       * Callers commit the offset only after the DataView write succeeds.
       */
      #prepareScalar(size) {
        this.#ensureCapacity(size);
        return this.#offset;
      }
      toUint8Array() {
        return this.#buffer.slice(0, this.#offset);
      }
      #ensureCapacity(additionalBytes) {
        const requiredLength = this.#offset + additionalBytes;
        if (requiredLength <= this.#buffer.length) {
          return;
        }
        let nextLength = this.#buffer.length;
        while (nextLength < requiredLength) {
          nextLength *= 2;
        }
        const nextBuffer = new Uint8Array(nextLength);
        nextBuffer.set(this.#buffer);
        this.#buffer = nextBuffer;
        this.#view = new DataView(nextBuffer.buffer);
      }
    };
    UNBOUNDED_MAX_LENGTH = 4294967295;
    BaseType = class {
      name;
      constructor(name = void 0) {
        this.name = name;
      }
      encode(value, options) {
        const writer = new Writer(options?.maxDepth);
        this._write(value, writer, this.name ?? this.kind);
        return writer.toUint8Array();
      }
      decode(input, options) {
        const reader = new Reader(input, options?.maxDepth);
        const value = this._read(reader, this.name ?? this.kind);
        reader.done(this.name ?? this.kind);
        return value;
      }
      validateXdr(input, options) {
        try {
          this.decode(input, options);
          return true;
        } catch (error) {
          if (error instanceof XdrError) {
            return false;
          }
          throw error;
        }
      }
      validate(value) {
        try {
          const writer = new Writer();
          this._write(value, writer, this.name ?? this.kind);
          return true;
        } catch (error) {
          if (error instanceof XdrError) {
            return false;
          }
          throw error;
        }
      }
    };
    ArrayType = class extends BaseType {
      kind = "array";
      element;
      maxLength;
      constructor(element, maxLength) {
        super();
        assertLength(maxLength, "array maxLength");
        this.element = element;
        this.maxLength = maxLength;
      }
      _read(reader, path) {
        reader.enter(path);
        try {
          const length = reader.readUint32(path);
          if (length > this.maxLength) {
            throw new XdrError(
              `${path}: array length ${length} exceeds maximum ${this.maxLength}`
            );
          }
          if (length > reader.remaining) {
            throw new XdrError(
              `${path}: array length ${length} exceeds remaining ${reader.remaining} byte(s)`
            );
          }
          return readArray(reader, length, this.element, path);
        } finally {
          reader.exit();
        }
      }
      _write(value, writer, path) {
        writer.enter(path);
        try {
          assertArray(value, path);
          if (value.length > this.maxLength) {
            throw new XdrError(
              `${path}: array length ${value.length} exceeds maximum ${this.maxLength}`
            );
          }
          writer.writeUint32(value.length);
          writeArray(value, writer, this.element, path);
        } finally {
          writer.exit();
        }
      }
    };
    BoolType = class extends BaseType {
      kind = "bool";
      _read(reader, path) {
        const value = reader.readUint32(path);
        if (value === 0) return false;
        if (value === 1) return true;
        throw new XdrError(`${path}: invalid bool discriminant ${value}`);
      }
      _write(value, writer, path) {
        if (typeof value !== "boolean") {
          throw new XdrError(`${path}: expected boolean`);
        }
        writer.writeUint32(value ? 1 : 0);
      }
    };
    BOOL_TYPE = new BoolType();
    RESERVED_ENUM_MEMBER_NAMES = /* @__PURE__ */ new Set([
      // Assigning '__proto__' onto the schema would invoke the inherited prototype
      // setter instead of defining a member constant.
      "__proto__",
      "name",
      "kind",
      "encode",
      "decode",
      "validate",
      "_read",
      "_write",
      "nameByValue"
    ]);
    EnumType = class extends BaseType {
      kind = "enum";
      // Maps wire value → declared member name. Public so the generic toJson
      // walker can render numeric enums as their string names.
      nameByValue;
      #valuesSet = /* @__PURE__ */ new Set();
      constructor(name, values) {
        super(name);
        const nameByValue = /* @__PURE__ */ new Map();
        for (const [memberName, memberValue] of Object.entries(values)) {
          assertIntRange(
            memberValue,
            -2147483648,
            2147483647,
            `${name}.${memberName}`
          );
          if (this.#valuesSet.has(memberValue)) {
            throw new XdrError(`${name}: duplicate enum value ${memberValue}`);
          }
          this.#valuesSet.add(memberValue);
          nameByValue.set(memberValue, memberName);
        }
        this.nameByValue = nameByValue;
      }
      _read(reader, path) {
        const value = reader.readInt32(path);
        if (!this.#valuesSet.has(value)) {
          throw new XdrError(`${path}: unknown enum value ${value}`);
        }
        return value;
      }
      _write(value, writer, path) {
        if (typeof value !== "number" || !this.#valuesSet.has(value)) {
          throw new XdrError(`${path}: unknown enum value ${String(value)}`);
        }
        writer.writeInt32(value);
      }
    };
    IntType = class extends BaseType {
      kind = "int32";
      _read(reader, path) {
        return reader.readInt32(path);
      }
      _write(value, writer, path) {
        assertIntRange(value, -2147483648, 2147483647, path);
        writer.writeInt32(value);
      }
    };
    HyperType = class extends BaseType {
      kind = "int64";
      _read(reader, path) {
        return reader.readBigInt64(path);
      }
      _write(value, writer, path) {
        assertBigIntRange(value, -(1n << 63n), (1n << 63n) - 1n, path);
        writer.writeBigInt64(value);
      }
    };
    LazyType = class extends BaseType {
      kind = "lazy";
      getSchema;
      constructor(getSchema) {
        super();
        this.getSchema = getSchema;
      }
      _read(reader, path) {
        reader.enter(path);
        try {
          return this.getSchema()._read(reader, path);
        } finally {
          reader.exit();
        }
      }
      _write(value, writer, path) {
        writer.enter(path);
        try {
          this.getSchema()._write(value, writer, path);
        } finally {
          writer.exit();
        }
      }
    };
    OpaqueType = class extends BaseType {
      constructor(length, name) {
        super(name);
        this.length = length;
        assertLength(length, "opaque length");
      }
      length;
      kind = "opaque";
      _read(reader, path) {
        const bytes = reader.readBytes(this.length, path);
        reader.skipPadding(this.length, path);
        return bytes;
      }
      _write(value, writer, path) {
        assertUint8Array(value, path);
        if (value.length !== this.length) {
          throw new XdrError(
            `${path}: expected ${this.length} byte(s), got ${value.length}`
          );
        }
        writer.writeBytes(value);
        writer.writePadding(value.length);
      }
    };
    OptionType = class extends BaseType {
      kind = "option";
      element;
      constructor(element) {
        super();
        this.element = element;
      }
      _read(reader, path) {
        reader.enter(path);
        try {
          const present = BOOL_TYPE._read(reader, `${path}.present`);
          if (!present) {
            return null;
          }
          const value = this.element._read(reader, `${path}.value`);
          if (value === null) {
            throw new XdrError(
              `${path}: present option decoded to null, which is how an absent option is represented; wrap the element in a single-field struct to distinguish the two`
            );
          }
          return value;
        } finally {
          reader.exit();
        }
      }
      _write(value, writer, path) {
        writer.enter(path);
        try {
          BOOL_TYPE._write(value !== null, writer, `${path}.present`);
          if (value !== null) {
            this.element._write(value, writer, `${path}.value`);
          }
        } finally {
          writer.exit();
        }
      }
    };
    StringType = class extends BaseType {
      constructor(maxLength) {
        super();
        this.maxLength = maxLength;
        assertLength(maxLength, "string maxLength");
      }
      maxLength;
      kind = "string";
      _read(reader, path) {
        const length = reader.readUint32(path);
        if (length > this.maxLength) {
          throw new XdrError(
            `${path}: string byte length ${length} exceeds maximum ${this.maxLength}`
          );
        }
        const bytes = reader.readBytes(length, path);
        reader.skipPadding(length, path);
        return bytes;
      }
      _write(value, writer, path) {
        assertUint8Array(value, path);
        if (value.length > this.maxLength) {
          throw new XdrError(
            `${path}: string byte length ${value.length} exceeds maximum ${this.maxLength}`
          );
        }
        writer.writeUint32(value.length);
        writer.writeBytes(value);
        writer.writePadding(value.length);
      }
    };
    StructType = class extends BaseType {
      kind = "struct";
      // Ordered [fieldName, schema] pairs. Public so the generic toJson/fromJson
      // walker can introspect struct shape without going through internals.
      entries;
      constructor(name, fields) {
        super(name);
        if (Object.getOwnPropertyNames(fields).includes("__proto__")) {
          throw new XdrError(
            `${name}: struct field name '__proto__' is not allowed`
          );
        }
        this.entries = Object.entries(fields);
      }
      _read(reader, path) {
        reader.enter(path);
        try {
          const value = {};
          for (const [key, schema] of this.entries) {
            value[key] = schema._read(reader, `${path}.${key}`);
          }
          return value;
        } finally {
          reader.exit();
        }
      }
      _write(value, writer, path) {
        writer.enter(path);
        try {
          if (!isPlainObject(value)) {
            throw new XdrError(`${path}: expected plain object`);
          }
          const record = value;
          for (const [key, schema] of this.entries) {
            if (!Object.prototype.hasOwnProperty.call(record, key)) {
              throw new XdrError(`${path}.${key}: missing struct field`);
            }
            schema._write(record[key], writer, `${path}.${key}`);
          }
        } finally {
          writer.exit();
        }
      }
    };
    UIntType = class extends BaseType {
      kind = "uint32";
      _read(reader, path) {
        return reader.readUint32(path);
      }
      _write(value, writer, path) {
        assertIntRange(value, 0, 4294967295, path);
        writer.writeUint32(value);
      }
    };
    UHyperType = class extends BaseType {
      kind = "uint64";
      _read(reader, path) {
        return reader.readBigUint64(path);
      }
      _write(value, writer, path) {
        assertBigIntRange(value, 0n, (1n << 64n) - 1n, path);
        writer.writeBigUint64(value);
      }
    };
    DEFAULT_CASE_NAME = "default";
    UnionType = class extends BaseType {
      kind = "union";
      // Exposed publicly so the generic toJson/fromJson walker can introspect
      // union shape (discriminator schema, case list, default arm, switch field).
      switchOn;
      cases;
      defaultArm;
      switchKey;
      #casesByDiscriminant = /* @__PURE__ */ new Map();
      constructor(name, switchOn, cases, defaultArm, switchKey) {
        super(name);
        if (switchKey === "__proto__") {
          throw new XdrError(`${name}: switchKey '__proto__' is not allowed`);
        }
        this.switchOn = switchOn;
        this.cases = cases;
        this.defaultArm = defaultArm;
        this.switchKey = switchKey;
        if (cases.length === 0 && defaultArm === void 0) {
          throw new XdrError(
            `${name}: union needs at least one case or a default arm`
          );
        }
        const names = /* @__PURE__ */ new Set();
        for (const unionCase of cases) {
          if (!switchOn.validate(unionCase.discriminant)) {
            throw new XdrError(
              `${name}.${unionCase.name}: case discriminator ${String(
                unionCase.discriminant
              )} is not a valid ${switchOn.name ?? switchOn.kind} value`
            );
          }
          if (names.has(unionCase.name)) {
            throw new XdrError(
              `${name}: duplicate union case name ${unionCase.name}`
            );
          }
          names.add(unionCase.name);
          if (this.#casesByDiscriminant.has(unionCase.discriminant)) {
            throw new XdrError(
              `${name}: duplicate union discriminator ${String(
                unionCase.discriminant
              )}`
            );
          }
          assertArmPayloadName(name, unionCase.name, unionCase.arm, switchKey);
          this.#casesByDiscriminant.set(unionCase.discriminant, unionCase);
        }
        if (defaultArm !== void 0) {
          assertArmPayloadName(name, DEFAULT_CASE_NAME, defaultArm, switchKey);
        }
      }
      _read(reader, path) {
        reader.enter(path);
        try {
          const discriminant = this.switchOn._read(
            reader,
            `${path}.${this.switchKey}`
          );
          const unionCase = this.#casesByDiscriminant.get(discriminant);
          const arm = unionCase?.arm ?? this.defaultArm;
          if (arm === void 0) {
            throw new XdrError(
              `${path}: no case for union discriminator ${String(discriminant)}`
            );
          }
          return readUnionArm(
            discriminant,
            arm,
            this.switchKey,
            reader,
            `${path}.${unionCase?.name ?? DEFAULT_CASE_NAME}`
          );
        } finally {
          reader.exit();
        }
      }
      _write(value, writer, path) {
        writer.enter(path);
        try {
          if (!isPlainObject(value) || !Object.prototype.hasOwnProperty.call(value, this.switchKey)) {
            throw new XdrError(
              `${path}: expected union object with ${this.switchKey} discriminator`
            );
          }
          const unionValue = value;
          const switchValue = unionValue[this.switchKey];
          const unionCase = this.#casesByDiscriminant.get(switchValue);
          const arm = unionCase?.arm ?? this.defaultArm;
          if (arm === void 0) {
            throw new XdrError(
              `${path}: no case for union discriminator ${String(switchValue)}`
            );
          }
          this.switchOn._write(switchValue, writer, `${path}.${this.switchKey}`);
          writeUnionArm(
            unionValue,
            arm,
            writer,
            `${path}.${unionCase?.name ?? DEFAULT_CASE_NAME}`
          );
        } finally {
          writer.exit();
        }
      }
    };
    VarOpaqueType = class extends BaseType {
      constructor(maxLength, name) {
        super(name);
        this.maxLength = maxLength;
        assertLength(maxLength, "varOpaque maxLength");
      }
      maxLength;
      kind = "varOpaque";
      _read(reader, path) {
        const length = reader.readUint32(path);
        if (length > this.maxLength) {
          throw new XdrError(
            `${path}: opaque length ${length} exceeds maximum ${this.maxLength}`
          );
        }
        const bytes = reader.readBytes(length, path);
        reader.skipPadding(length, path);
        return bytes;
      }
      _write(value, writer, path) {
        assertUint8Array(value, path);
        if (value.length > this.maxLength) {
          throw new XdrError(
            `${path}: opaque length ${value.length} exceeds maximum ${this.maxLength}`
          );
        }
        writer.writeUint32(value.length);
        writer.writeBytes(value);
        writer.writePadding(value.length);
      }
    };
    VoidType = class extends BaseType {
      kind = "void";
      _read() {
        return void 0;
      }
      _write(value, _writer, path) {
        if (value !== void 0) {
          throw new XdrError(`${path}: expected void`);
        }
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/bigint-parts.js
function intRange(signed, bits) {
  const width = BigInt(bits);
  if (signed) {
    const limit = 1n << width - 1n;
    return [-limit, limit - 1n];
  }
  return [0n, (1n << width) - 1n];
}
function assertBigIntFits(value, signed, bits, name) {
  const [min, max] = intRange(signed, bits);
  if (value < min || value > max) {
    throw new XdrError(`${name}: value ${value} out of range [${min}, ${max}]`);
  }
}
function assertDecimalDigitBudget(s, bits, name) {
  const maxDigits = Math.ceil(bits * LOG10_OF_2) + DIGIT_BUDGET_SLACK;
  if (s.length > maxDigits) {
    throw new XdrError(
      `${name}: decimal string length ${s.length} exceeds the ${maxDigits}-character budget for a ${bits}-bit integer`
    );
  }
}
function assertDecimalString(s, name) {
  if (!DECIMAL_INTEGER.test(s)) {
    throw new XdrError(`${name}: "${s}" is not a decimal integer string`);
  }
}
function assertIntFits(value, signed, bits, name) {
  if (!Number.isInteger(value)) {
    throw new XdrError(`${name}: value ${value} is not an integer`);
  }
  const max = signed ? 2 ** (bits - 1) - 1 : 2 ** bits - 1;
  const min = signed ? -2147483648 : 0;
  if (value < min || value > max) {
    throw new XdrError(`${name}: value ${value} out of range [${min}, ${max}]`);
  }
}
function bigIntTo128Parts(value, signed) {
  const unsigned = signed && value < 0n ? value + MASK_HI_SIGNED_128 * 2n : value;
  const lo = unsigned & MASK_64;
  const hiBits = unsigned >> 64n & MASK_64;
  const hi = signed ? toSigned64(hiBits) : hiBits;
  return { hi, lo };
}
function partsTo128BigInt(parts, signed) {
  const hi = signed ? to64Bits(parts.hi) : parts.hi;
  const combined = hi << 64n | parts.lo & MASK_64;
  return signed && combined >= MASK_HI_SIGNED_128 ? combined - MASK_HI_SIGNED_128 * 2n : combined;
}
function bigIntTo256Parts(value, signed) {
  const unsigned = signed && value < 0n ? value + MASK_HI_SIGNED_256 * 2n : value;
  const loLo = unsigned & MASK_64;
  const loHi = unsigned >> 64n & MASK_64;
  const hiLo = unsigned >> 128n & MASK_64;
  const hiHiBits = unsigned >> 192n & MASK_64;
  const hiHi = signed ? toSigned64(hiHiBits) : hiHiBits;
  return { hiHi, hiLo, loHi, loLo };
}
function partsTo256BigInt(parts, signed) {
  const hiHi = signed ? to64Bits(parts.hiHi) : parts.hiHi;
  const combined = hiHi << 192n | (parts.hiLo & MASK_64) << 128n | (parts.loHi & MASK_64) << 64n | parts.loLo & MASK_64;
  return signed && combined >= MASK_HI_SIGNED_256 ? combined - MASK_HI_SIGNED_256 * 2n : combined;
}
function toSigned64(bits) {
  return bits >= 1n << 63n ? bits - (1n << 64n) : bits;
}
function to64Bits(value) {
  return value < 0n ? value + (1n << 64n) : value;
}
var MASK_64, LOG10_OF_2, DIGIT_BUDGET_SLACK, MASK_HI_SIGNED_128, MASK_HI_SIGNED_256, DECIMAL_INTEGER;
var init_bigint_parts = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/bigint-parts.js"() {
    init_js_xdr();
    MASK_64 = (1n << 64n) - 1n;
    LOG10_OF_2 = 0.30103;
    DIGIT_BUDGET_SLACK = 2;
    MASK_HI_SIGNED_128 = 1n << 127n;
    MASK_HI_SIGNED_256 = 1n << 255n;
    DECIMAL_INTEGER = /^[+-]?[0-9]+$/;
  }
});

// node_modules/uint8array-extras/index.js
function isType(value, typeConstructor, typeStringified) {
  if (!value) {
    return false;
  }
  if (value.constructor === typeConstructor) {
    return true;
  }
  return objectToString.call(value) === typeStringified;
}
function isUint8Array(value) {
  return isType(value, Uint8Array, uint8ArrayStringified);
}
function isArrayBuffer(value) {
  return isType(value, ArrayBuffer, arrayBufferStringified);
}
function isUint8ArrayOrArrayBuffer(value) {
  return isUint8Array(value) || isArrayBuffer(value);
}
function toUint8ArrayIfArrayBuffer(value) {
  return isArrayBuffer(value) ? new Uint8Array(value) : value;
}
function assertUint8ArrayOrArrayBuffer(value) {
  if (!isUint8ArrayOrArrayBuffer(value)) {
    throw new TypeError(`Expected \`Uint8Array\` or \`ArrayBuffer\`, got \`${typeof value}\``);
  }
}
function concatUint8Arrays(arrays, totalLength) {
  if (arrays.length === 0) {
    return new Uint8Array(0);
  }
  totalLength ??= arrays.reduce((accumulator, currentValue) => accumulator + currentValue.byteLength, 0);
  const returnValue = new Uint8Array(totalLength);
  let offset = 0;
  for (let array2 of arrays) {
    assertUint8ArrayOrArrayBuffer(array2);
    array2 = toUint8ArrayIfArrayBuffer(array2);
    returnValue.set(array2, offset);
    offset += array2.length;
  }
  return returnValue;
}
function areUint8ArraysEqual(a, b) {
  assertUint8ArrayOrArrayBuffer(a);
  assertUint8ArrayOrArrayBuffer(b);
  a = toUint8ArrayIfArrayBuffer(a);
  b = toUint8ArrayIfArrayBuffer(b);
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  for (let index = 0; index < a.length; index++) {
    if (a[index] !== b[index]) {
      return false;
    }
  }
  return true;
}
function uint8ArrayToString(array2, encoding = "utf8") {
  assertUint8ArrayOrArrayBuffer(array2);
  cachedDecoders[encoding] ??= new globalThis.TextDecoder(encoding);
  return cachedDecoders[encoding].decode(array2);
}
function assertString(value) {
  if (typeof value !== "string") {
    throw new TypeError(`Expected \`string\`, got \`${typeof value}\``);
  }
}
function stringToUint8Array(string) {
  assertString(string);
  return cachedEncoder.encode(string);
}
function uint8ArrayToHex(array2) {
  assertUint8ArrayOrArrayBuffer(array2);
  array2 = toUint8ArrayIfArrayBuffer(array2);
  let hexString = "";
  for (let index = 0; index < array2.length; index++) {
    hexString += byteToHexLookupTable[array2[index]];
  }
  return hexString;
}
function hexToUint8Array(hexString) {
  assertString(hexString);
  if (hexString.length % 2 !== 0) {
    throw new Error("Invalid Hex string length.");
  }
  const resultLength = hexString.length / 2;
  const bytes = new Uint8Array(resultLength);
  for (let index = 0; index < resultLength; index++) {
    const highNibble = hexToDecimalLookupTable[hexString[index * 2]];
    const lowNibble = hexToDecimalLookupTable[hexString[index * 2 + 1]];
    if (highNibble === void 0 || lowNibble === void 0) {
      throw new Error(`Invalid Hex character encountered at position ${index * 2}`);
    }
    bytes[index] = highNibble << 4 | lowNibble;
  }
  return bytes;
}
var objectToString, uint8ArrayStringified, arrayBufferStringified, cachedDecoders, cachedEncoder, byteToHexLookupTable, hexToDecimalLookupTable;
var init_uint8array_extras = __esm({
  "node_modules/uint8array-extras/index.js"() {
    objectToString = Object.prototype.toString;
    uint8ArrayStringified = "[object Uint8Array]";
    arrayBufferStringified = "[object ArrayBuffer]";
    cachedDecoders = {
      utf8: new globalThis.TextDecoder("utf8")
    };
    cachedEncoder = new globalThis.TextEncoder();
    byteToHexLookupTable = Array.from({ length: 256 }, (_, index) => index.toString(16).padStart(2, "0"));
    hexToDecimalLookupTable = {
      0: 0,
      1: 1,
      2: 2,
      3: 3,
      4: 4,
      5: 5,
      6: 6,
      7: 7,
      8: 8,
      9: 9,
      a: 10,
      b: 11,
      c: 12,
      d: 13,
      e: 14,
      f: 15,
      A: 10,
      B: 11,
      C: 12,
      D: 13,
      E: 14,
      F: 15
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/util/base64.js
function base64ToUint8Array(base64) {
  if (typeof base64 !== "string") {
    throw new TypeError(`Expected \`string\`, got \`${typeof base64}\``);
  }
  const normalized = base64.includes("-") || base64.includes("_") ? base64.replace(/-/g, "+").replace(/_/g, "/") : base64;
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
function uint8ArrayToBase64(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError(`Expected \`Uint8Array\`, got \`${typeof bytes}\``);
  }
  let base64 = "";
  for (let i = 0; i < bytes.length; i += ENCODE_CHUNK_SIZE) {
    const chunk = bytes.subarray(i, i + ENCODE_CHUNK_SIZE);
    base64 += btoa(
      String.fromCharCode.apply(null, chunk)
    );
  }
  return base64;
}
var ENCODE_CHUNK_SIZE;
var init_base64 = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/util/base64.js"() {
    ENCODE_CHUNK_SIZE = 65535;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/xdr-string.js
function hexDigit(code) {
  if (code >= 48 && code <= 57) return code - 48;
  if (code >= 65 && code <= 70) return code - 65 + 10;
  if (code >= 97 && code <= 102) return code - 97 + 10;
  return -1;
}
function xdrString(maxLength) {
  return new XdrStringType(maxLength);
}
var HEX, XdrString, XdrStringType;
var init_xdr_string = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/xdr-string.js"() {
    init_uint8array_extras();
    init_js_xdr();
    HEX = "0123456789abcdef";
    XdrString = class _XdrString {
      bytes;
      /**
       * A string input is UTF-8 encoded. A lone surrogate (for example from
       * a `slice()` that cuts a surrogate pair) encodes as U+FFFD with no
       * error. Check `String.prototype.isWellFormed()` (ES2024) first when the
       * input can be cut text.
       */
      constructor(input) {
        if (input instanceof _XdrString) {
          this.bytes = input.bytes.slice();
        } else if (typeof input === "string") {
          this.bytes = new TextEncoder().encode(input);
        } else if (input instanceof Uint8Array) {
          this.bytes = input;
        } else {
          throw new TypeError(
            "XdrString: expected string, Uint8Array, or XdrString"
          );
        }
      }
      get length() {
        return this.bytes.length;
      }
      /**
       * Strict UTF-8 decode. Throws if the bytes aren't valid UTF-8.
       * Use this when you know the content is text and want to fail loudly
       * if a binary payload sneaks in. Note that implicit JS string coercion
       * (e.g. template literals) calls the lenient `toString()` instead.
       */
      toStringStrict() {
        return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
          this.bytes
        );
      }
      /**
       * Lenient UTF-8 decode. Invalid sequences are replaced with U+FFFD, but no error is thrown. Use this when you want to be resilient to binary payloads
       * and just want something readable out of the bytes, even if it's not the
       * original intended string.
       */
      toString() {
        return new TextDecoder("utf-8", { fatal: false, ignoreBOM: true }).decode(
          this.bytes
        );
      }
      /**
       * Best-effort decode. Returns a JS string if the bytes are valid UTF-8,
       * otherwise returns the raw bytes. Lets callers pattern-match on what
       * came back without try/catch.
       */
      asStringOrBytes() {
        try {
          return this.toStringStrict();
        } catch {
          return this.bytes;
        }
      }
      /**
       * SEP-0051 escape form — printable ASCII passes through, control bytes
       * and high bytes are escaped (`\0` `\t` `\n` `\r` `\\` `\xNN`). Suitable
       * for log lines and JSON embedding; reversible via `XdrString.fromJson`.
       */
      toJson() {
        let out = "";
        for (let i = 0; i < this.bytes.length; i += 1) {
          const b = this.bytes[i];
          switch (b) {
            case 0:
              out += "\\0";
              break;
            case 9:
              out += "\\t";
              break;
            case 10:
              out += "\\n";
              break;
            case 13:
              out += "\\r";
              break;
            case 92:
              out += "\\\\";
              break;
            default:
              if (b >= 32 && b <= 126) {
                out += String.fromCharCode(b);
              } else {
                out += "\\x" + HEX[b >> 4 & 15] + HEX[b & 15];
              }
          }
        }
        return out;
      }
      /**
       * JavaScript-standard `JSON.stringify` hook — delegates to {@link toJson};
       * call that instead. (Duplicated from `XdrValue` because `XdrString` does
       * not extend it.)
       */
      toJSON() {
        return this.toJson();
      }
      /** Inverse of `toJson` — parse a SEP-0051 escape string to an XdrString. */
      static fromJson(escaped) {
        const out = [];
        for (let i = 0; i < escaped.length; i += 1) {
          const ch = escaped.charCodeAt(i);
          if (ch === 92) {
            const next = escaped.charCodeAt(i + 1);
            switch (next) {
              case 92:
                out.push(92);
                i += 1;
                break;
              case 48:
                out.push(0);
                i += 1;
                break;
              case 116:
                out.push(9);
                i += 1;
                break;
              case 110:
                out.push(10);
                i += 1;
                break;
              case 114:
                out.push(13);
                i += 1;
                break;
              case 120:
              case 88: {
                if (i + 3 >= escaped.length) {
                  throw new XdrError(
                    `XdrString: truncated \\x escape at index ${i}`
                  );
                }
                const hi = hexDigit(escaped.charCodeAt(i + 2));
                const lo = hexDigit(escaped.charCodeAt(i + 3));
                if (hi < 0 || lo < 0) {
                  throw new XdrError(
                    `XdrString: invalid \\x escape "${escaped.slice(i, i + 4)}"`
                  );
                }
                out.push(hi << 4 | lo);
                i += 3;
                break;
              }
              default:
                throw new XdrError(
                  `XdrString: unsupported escape \\${escaped[i + 1] ?? ""}`
                );
            }
          } else if (ch >= 32 && ch <= 126) {
            out.push(ch);
          } else {
            throw new XdrError(
              `XdrString: non-ASCII char (code 0x${ch.toString(16)}) at index ${i}`
            );
          }
        }
        return new _XdrString(Uint8Array.from(out));
      }
      equals(other) {
        if (this === other) return true;
        if (!(other instanceof _XdrString)) return false;
        return areUint8ArraysEqual(this.bytes, other.bytes);
      }
    };
    XdrStringType = class extends BaseType {
      kind = "string";
      maxLength;
      #inner;
      constructor(maxLength) {
        super();
        this.maxLength = maxLength;
        this.#inner = string_(maxLength);
      }
      _read(reader, path) {
        return new XdrString(this.#inner._read(reader, path));
      }
      _write(value, writer, path) {
        if (!(value instanceof XdrString) && typeof value !== "string" && !(value instanceof Uint8Array)) {
          throw new XdrError(`${path}: expected string, Uint8Array, or XdrString`);
        }
        const xs = value instanceof XdrString ? value : new XdrString(value);
        this.#inner._write(xs.bytes, writer, path);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/json-names.js
function snakeCase(input) {
  let out = "";
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const prev = i > 0 ? input[i - 1] : "";
    const next = i + 1 < input.length ? input[i + 1] : "";
    const isCamelBoundary = isUpperAscii(ch) && (isLowerAscii(prev) || isDigitAscii(prev));
    const isAcronymBoundary = isUpperAscii(ch) && isUpperAscii(prev) && isLowerAscii(next);
    if (i > 0 && (isCamelBoundary || isAcronymBoundary)) out += "_";
    out += ch.toLowerCase();
  }
  return out;
}
function structFieldJsonName(field2) {
  return snakeCase(field2);
}
function legacyStructFieldJsonName(field2) {
  const name = snakeCase(field2);
  return RUST_KEYWORD_FIELDS.has(name) ? `${name}_` : void 0;
}
function acceptedStructJsonKeys(entries) {
  const cached = ACCEPTED_KEY_CACHE.get(entries);
  if (cached) return cached;
  const accepted = /* @__PURE__ */ new Set();
  for (const [k] of entries) {
    accepted.add(structFieldJsonName(k));
    const legacy = legacyStructFieldJsonName(k);
    if (legacy !== void 0) accepted.add(legacy);
  }
  ACCEPTED_KEY_CACHE.set(entries, accepted);
  return accepted;
}
function enumJsonNames(memberPrefix, nameByValue) {
  const cached = ENUM_NAME_CACHE.get(nameByValue);
  if (cached) return cached;
  const bySource = /* @__PURE__ */ new Map();
  const byJson = /* @__PURE__ */ new Map();
  for (const member of nameByValue.values()) {
    const stripped = memberPrefix && member.startsWith(memberPrefix) ? member.slice(memberPrefix.length) : member;
    const jsonName = snakeCase(stripped);
    bySource.set(member, jsonName);
    byJson.set(jsonName, member);
  }
  const result = { bySource, byJson };
  ENUM_NAME_CACHE.set(nameByValue, result);
  return result;
}
function unionCaseNames(schema) {
  const cached = UNION_NAME_CACHE.get(schema);
  if (cached) return cached;
  const result = buildUnionCaseNames(schema);
  UNION_NAME_CACHE.set(schema, result);
  return result;
}
function buildUnionCaseNames(schema) {
  const switchOn = schema.switchOn;
  const bySource = /* @__PURE__ */ new Map();
  const byJson = /* @__PURE__ */ new Map();
  if (switchOn.kind === "enum" && switchOn.nameByValue) {
    const enumNames = enumJsonNames(
      switchOn.memberPrefix,
      switchOn.nameByValue
    );
    for (const c of schema.cases) {
      const member = switchOn.nameByValue.get(c.discriminant);
      const jsonName = (member && enumNames.bySource.get(member)) ?? snakeCase(c.name);
      bySource.set(c.name, jsonName);
      byJson.set(jsonName, c.name);
    }
    return { bySource, byJson };
  }
  if (switchOn.kind === "int32" || switchOn.kind === "uint32") {
    for (const c of schema.cases) {
      const jsonName = typeof c.discriminant === "number" ? `v${c.discriminant}` : snakeCase(c.name);
      bySource.set(c.name, jsonName);
      byJson.set(jsonName, c.name);
    }
    return { bySource, byJson };
  }
  for (const c of schema.cases) {
    const jsonName = snakeCase(c.name);
    bySource.set(c.name, jsonName);
    byJson.set(jsonName, c.name);
  }
  return { bySource, byJson };
}
function isLowerAscii(ch) {
  return ch >= "a" && ch <= "z";
}
function isUpperAscii(ch) {
  return ch >= "A" && ch <= "Z";
}
function isDigitAscii(ch) {
  return ch >= "0" && ch <= "9";
}
var RUST_KEYWORD_FIELDS, ENUM_NAME_CACHE, UNION_NAME_CACHE, ACCEPTED_KEY_CACHE;
var init_json_names = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/json-names.js"() {
    RUST_KEYWORD_FIELDS = /* @__PURE__ */ new Set([
      "type",
      "ref",
      "move",
      "box",
      "self",
      "match",
      "loop",
      "fn",
      "mod",
      "in",
      "as"
    ]);
    ENUM_NAME_CACHE = /* @__PURE__ */ new WeakMap();
    UNION_NAME_CACHE = /* @__PURE__ */ new WeakMap();
    ACCEPTED_KEY_CACHE = /* @__PURE__ */ new WeakMap();
  }
});

// node_modules/@exodus/bytes/assert.js
function assertEmptyRest(rest) {
  if (Object.keys(rest).length > 0) throw new TypeError("Unexpected extra options");
}
var TypedArray;
var init_assert = __esm({
  "node_modules/@exodus/bytes/assert.js"() {
    TypedArray = Object.getPrototypeOf(Uint8Array);
  }
});

// node_modules/@exodus/bytes/fallback/platform.browser.js
var nativeBuffer, isHermes, isDeno, nativeEncoder, nativeDecoder, nativeDecoderLatin1;
var init_platform_browser = __esm({
  "node_modules/@exodus/bytes/fallback/platform.browser.js"() {
    nativeBuffer = null;
    isHermes = false;
    isDeno = false;
    nativeEncoder = /* @__PURE__ */ (() => new TextEncoder())();
    nativeDecoder = /* @__PURE__ */ (() => new TextDecoder("utf-8", { ignoreBOM: true }))();
    nativeDecoderLatin1 = /* @__PURE__ */ (() => new TextDecoder("latin1", { ignoreBOM: true }))();
  }
});

// node_modules/@exodus/bytes/fallback/_utils.js
function assertU8(arg) {
  if (arg && arg instanceof Uint8Array) return;
  throw new TypeError("Expected an Uint8Array");
}
function fromUint8(arr, format) {
  switch (format) {
    case "uint8":
      if (arr.constructor !== Uint8Array) throw new Error("Unexpected");
      return arr;
    case "arraybuffer":
      if (arr.byteLength !== arr.buffer.byteLength) throw new Error("Unexpected");
      return arr.buffer;
    case "buffer":
      if (arr.length <= 64) return Buffer2.from(arr);
      return Buffer2.from(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  throw new TypeError("Unexpected format");
}
var Buffer2, E_STRING;
var init_utils = __esm({
  "node_modules/@exodus/bytes/fallback/_utils.js"() {
    init_platform_browser();
    Buffer2 = /* @__PURE__ */ (() => globalThis.Buffer)();
    E_STRING = "Input is not a string";
  }
});

// node_modules/@exodus/bytes/fallback/latin1.js
function decodeLatin1(arr, start = 0, stop = arr.length) {
  start |= 0;
  stop |= 0;
  const total = stop - start;
  if (total === 0) return "";
  if (useLatin1atob && total >= 256 && total < 1e8 && arr.toBase64 === web64 && arr.BYTES_PER_ELEMENT === 1) {
    const sliced2 = start === 0 && stop === arr.length ? arr : arr.subarray(start, stop);
    return atob2(sliced2.toBase64());
  }
  if (total > maxFunctionArgs) {
    let prefix = "";
    for (let i = start; i < stop; ) {
      const i1 = Math.min(stop, i + maxFunctionArgs);
      prefix += String.fromCharCode.apply(String, arr.subarray(i, i1));
      i = i1;
    }
    return prefix;
  }
  const sliced = start === 0 && stop === arr.length ? arr : arr.subarray(start, stop);
  return String.fromCharCode.apply(String, sliced);
}
var atob2, web64, maxFunctionArgs, useLatin1atob, decodeAscii, useEncodeInto, encodeAscii;
var init_latin1 = __esm({
  "node_modules/@exodus/bytes/fallback/latin1.js"() {
    init_platform_browser();
    atob2 = /* @__PURE__ */ (() => globalThis.atob)();
    web64 = /* @__PURE__ */ (() => Uint8Array.prototype.toBase64)();
    maxFunctionArgs = 8192;
    useLatin1atob = web64 && atob2;
    decodeAscii = nativeBuffer ? (a) => (
      // Buffer is faster on Node.js (but only for long enough data), if we know that output is ascii
      a.byteLength >= 768 && !isDeno ? nativeBuffer.from(a.buffer, a.byteOffset, a.byteLength).latin1Slice(0, a.byteLength) : nativeDecoder.decode(a)
    ) : nativeDecoderLatin1 ? (a) => nativeDecoderLatin1.decode(a) : (a) => decodeLatin1(
      a instanceof Uint8Array ? a : new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
    );
    useEncodeInto = /* @__PURE__ */ (() => isHermes && nativeEncoder?.encodeInto)();
    encodeAscii = useEncodeInto ? (str, ERR) => {
      const codes = new Uint8Array(str.length + 4);
      const info = nativeEncoder.encodeInto(str, codes);
      if (info.read !== str.length || info.written !== str.length) throw new SyntaxError(ERR);
      return codes.subarray(0, str.length);
    } : nativeBuffer ? (str, ERR) => {
      const codes = nativeBuffer.from(str, "utf8");
      if (codes.length !== str.length) throw new SyntaxError(ERR);
      return new Uint8Array(codes.buffer, codes.byteOffset, codes.byteLength);
    } : (str, ERR) => {
      const codes = nativeEncoder.encode(str);
      if (codes.length !== str.length) throw new SyntaxError(ERR);
      return codes;
    };
  }
});

// node_modules/@exodus/bytes/fallback/base32.js
function toBase32(arr, mode, padding) {
  assertU8(arr);
  const fullChunks = Math.floor(arr.length / 5);
  const fullChunksBytes = fullChunks * 5;
  let o = "";
  let i = 0;
  const alphabet = BASE32_ALPHABETS[mode];
  const helpers = BASE32_HELPERS[mode];
  if (!helpers.pairs) {
    helpers.pairs = [];
    if (nativeDecoder) {
      helpers.codepairs = new Uint16Array(32 * 32);
      const u16 = helpers.codepairs;
      const u8 = new Uint8Array(u16.buffer, u16.byteOffset, u16.byteLength);
      for (let i2 = 0; i2 < 32; i2++) {
        const ic = alphabet[i2].charCodeAt(0);
        for (let j = 0; j < 32; j++) u8[i2 << 6 | j << 1] = u8[j << 6 | (i2 << 1) + 1] = ic;
      }
    } else {
      const p = helpers.pairs;
      for (let i2 = 0; i2 < 32; i2++) {
        for (let j = 0; j < 32; j++) p.push(`${alphabet[i2]}${alphabet[j]}`);
      }
    }
  }
  const { pairs, codepairs } = helpers;
  if (nativeDecoder) {
    const oa = new Uint16Array(fullChunks * 4);
    for (let j = 0; i < fullChunksBytes; i += 5) {
      const a = arr[i];
      const b = arr[i + 1];
      const c = arr[i + 2];
      const d = arr[i + 3];
      const e = arr[i + 4];
      const x0 = a << 2 | b >> 6;
      const x1 = (b & 63) << 4 | c >> 4;
      const x2 = (c & 15) << 6 | d >> 2;
      const x3 = (d & 3) << 8 | e;
      oa[j] = codepairs[x0];
      oa[j + 1] = codepairs[x1];
      oa[j + 2] = codepairs[x2];
      oa[j + 3] = codepairs[x3];
      j += 4;
    }
    o = decodeAscii(oa);
  } else if (useTemplates) {
    for (; i < fullChunksBytes; i += 5) {
      const a = arr[i];
      const b = arr[i + 1];
      const c = arr[i + 2];
      const d = arr[i + 3];
      const e = arr[i + 4];
      const x0 = a << 2 | b >> 6;
      const x1 = (b & 63) << 4 | c >> 4;
      const x2 = (c & 15) << 6 | d >> 2;
      const x3 = (d & 3) << 8 | e;
      o += `${pairs[x0]}${pairs[x1]}${pairs[x2]}${pairs[x3]}`;
    }
  } else {
    for (; i < fullChunksBytes; i += 5) {
      const a = arr[i];
      const b = arr[i + 1];
      const c = arr[i + 2];
      const d = arr[i + 3];
      const e = arr[i + 4];
      const x0 = a << 2 | b >> 6;
      const x1 = (b & 63) << 4 | c >> 4;
      const x2 = (c & 15) << 6 | d >> 2;
      const x3 = (d & 3) << 8 | e;
      o += pairs[x0];
      o += pairs[x1];
      o += pairs[x2];
      o += pairs[x3];
    }
  }
  let carry = 0;
  let shift = 3;
  for (; i < arr.length; i++) {
    const x = arr[i];
    o += alphabet[carry | x >> shift];
    if (shift >= 5) {
      shift -= 5;
      o += alphabet[x >> shift & 31];
    }
    carry = x << 5 - shift & 31;
    shift += 3;
  }
  if (shift !== 3) o += alphabet[carry];
  if (padding) o += ["", "======", "====", "===", "="][arr.length - fullChunksBytes];
  return o;
}
function fromBase32(str, mode) {
  let inputLength = str.length;
  while (str[inputLength - 1] === "=") inputLength--;
  const paddingLength2 = str.length - inputLength;
  const tailLength = inputLength % 8;
  const mainLength = inputLength - tailLength;
  if (![0, 2, 4, 5, 7].includes(tailLength)) throw new SyntaxError(E_LENGTH);
  if (paddingLength2 > 7 || paddingLength2 !== 0 && str.length % 8 !== 0) {
    throw new SyntaxError(E_PADDING);
  }
  const alphabet = BASE32_ALPHABETS[mode];
  const helpers = BASE32_HELPERS[mode];
  if (!helpers.fromMap) {
    helpers.fromMap = new Int8Array(mapSize).fill(-1);
    const m2 = helpers.fromMap;
    alphabet.forEach((c, i2) => {
      m2[c.charCodeAt(0)] = m2[c.toLowerCase().charCodeAt(0)] = i2;
    });
    if (mode === 2) {
      m2[73] = m2[76] = m2[105] = m2[108] = m2[49];
      m2[79] = m2[111] = m2[48];
    }
  }
  const m = helpers.fromMap;
  const arr = new Uint8Array(Math.floor(inputLength * 5 / 8));
  let at = 0;
  let i = 0;
  if (nativeEncoder) {
    const codes = encodeAscii(str, E_CHAR);
    for (; i < mainLength; i += 8) {
      const x0 = codes[i];
      const x1 = codes[i + 1];
      const x2 = codes[i + 2];
      const x3 = codes[i + 3];
      const x4 = codes[i + 4];
      const x5 = codes[i + 5];
      const x6 = codes[i + 6];
      const x7 = codes[i + 7];
      const a = m[x0] << 15 | m[x1] << 10 | m[x2] << 5 | m[x3];
      const b = m[x4] << 15 | m[x5] << 10 | m[x6] << 5 | m[x7];
      if (a < 0 || b < 0) throw new SyntaxError(E_CHAR);
      arr[at] = a >> 12;
      arr[at + 1] = a >> 4 & 255;
      arr[at + 2] = a << 4 & 255 | b >> 16;
      arr[at + 3] = b >> 8 & 255;
      arr[at + 4] = b & 255;
      at += 5;
    }
  } else {
    for (; i < mainLength; i += 8) {
      const x0 = str.charCodeAt(i);
      const x1 = str.charCodeAt(i + 1);
      const x2 = str.charCodeAt(i + 2);
      const x3 = str.charCodeAt(i + 3);
      const x4 = str.charCodeAt(i + 4);
      const x5 = str.charCodeAt(i + 5);
      const x6 = str.charCodeAt(i + 6);
      const x7 = str.charCodeAt(i + 7);
      const a = m[x0] << 15 | m[x1] << 10 | m[x2] << 5 | m[x3];
      const b = m[x4] << 15 | m[x5] << 10 | m[x6] << 5 | m[x7];
      if (a < 0 || b < 0) throw new SyntaxError(E_CHAR);
      arr[at] = a >> 12;
      arr[at + 1] = a >> 4 & 255;
      arr[at + 2] = a << 4 & 255 | b >> 16;
      arr[at + 3] = b >> 8 & 255;
      arr[at + 4] = b & 255;
      at += 5;
    }
  }
  if (tailLength < 2) return arr;
  const ab = m[str.charCodeAt(i++)] << 5 | m[str.charCodeAt(i++)];
  if (ab < 0) throw new SyntaxError(E_CHAR);
  arr[at++] = ab >> 2;
  if (tailLength < 4) {
    if (ab & 3) throw new SyntaxError(E_LAST);
    return arr;
  }
  const cd = m[str.charCodeAt(i++)] << 5 | m[str.charCodeAt(i++)];
  if (cd < 0) throw new SyntaxError(E_CHAR);
  arr[at++] = ab << 6 & 255 | cd >> 4;
  if (tailLength < 5) {
    if (cd & 15) throw new SyntaxError(E_LAST);
    return arr;
  }
  const e = m[str.charCodeAt(i++)];
  if (e < 0) throw new SyntaxError(E_CHAR);
  arr[at++] = cd << 4 & 255 | e >> 1;
  if (tailLength < 7) {
    if (e & 1) throw new SyntaxError(E_LAST);
    return arr;
  }
  const fg = m[str.charCodeAt(i++)] << 5 | m[str.charCodeAt(i++)];
  if (fg < 0) throw new SyntaxError(E_CHAR);
  arr[at++] = e << 7 & 255 | fg >> 3;
  if (fg & 7) throw new SyntaxError(E_LAST);
  return arr;
}
var BASE32_HELPERS, BASE32_ALPHABETS, E_CHAR, E_PADDING, E_LENGTH, E_LAST, useTemplates, mapSize;
var init_base32 = __esm({
  "node_modules/@exodus/bytes/fallback/base32.js"() {
    init_utils();
    init_platform_browser();
    init_latin1();
    BASE32_HELPERS = [{}, {}, {}];
    BASE32_ALPHABETS = [
      [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"],
      // RFC 4648, #6
      [..."0123456789ABCDEFGHIJKLMNOPQRSTUV"],
      // RFC 4648, #7
      [..."0123456789ABCDEFGHJKMNPQRSTVWXYZ"]
      // Crockford, base (see extra below in fromMap)
    ];
    E_CHAR = "Invalid character in base32 input";
    E_PADDING = "Invalid base32 padding";
    E_LENGTH = "Invalid base32 length";
    E_LAST = "Invalid last chunk";
    useTemplates = isHermes;
    mapSize = nativeEncoder ? 128 : 65536;
  }
});

// node_modules/@exodus/bytes/base32.js
function fromBase32common(str, mode, padding, format, rest) {
  if (typeof str !== "string") throw new TypeError(E_STRING);
  if (rest !== null) assertEmptyRest(rest);
  if (padding === true) {
    if (str.length % 8 !== 0) throw new SyntaxError(E_PADDING);
  } else if (padding === false) {
    if (str.endsWith("=")) throw new SyntaxError("Did not expect padding in base32 input");
  } else if (padding !== "both") {
    throw new TypeError("Invalid padding option");
  }
  return fromUint8(fromBase32(str, mode), format);
}
var fromBase32wrap, fromBase322, fromBase32hex, fromBase32crockford, toBase322;
var init_base322 = __esm({
  "node_modules/@exodus/bytes/base32.js"() {
    init_assert();
    init_utils();
    init_base32();
    fromBase32wrap = (mode) => (str, options) => {
      if (!options) return fromBase32common(str, mode, "both", "uint8", null);
      const { format = "uint8", padding = "both", ...rest } = options;
      return fromBase32common(str, mode, padding, format, rest);
    };
    fromBase322 = fromBase32wrap(0);
    fromBase32hex = fromBase32wrap(1);
    fromBase32crockford = fromBase32wrap(2);
    toBase322 = (arr, { padding = false } = {}) => toBase32(arr, 0, padding);
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/util/checksum.js
function verifyChecksum(expected, actual) {
  if (expected.length !== actual.length) {
    return false;
  }
  if (expected.length === 0) {
    return true;
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (expected[i] !== actual[i]) {
      return false;
    }
  }
  return true;
}
var init_checksum = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/util/checksum.js"() {
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/strkey.js
function hasVersionByteName(versionByteName) {
  return Object.prototype.hasOwnProperty.call(versionBytes, versionByteName);
}
function encodedLengthRange(name) {
  switch (name) {
    case "ed25519PublicKey":
    case "ed25519SecretSeed":
    case "preAuthTx":
    case "sha256Hash":
    case "contract":
    case "liquidityPool":
      return [56, 56];
    case "claimableBalance":
      return [58, 58];
    case "med25519PublicKey":
    case "muxedContract":
      return [69, 69];
    case "signedPayload":
      return [56, 165];
  }
}
function hasValidStrkeyFormat(versionByteName, encoded) {
  if (!hasVersionByteName(versionByteName)) {
    return false;
  }
  const [minLen, maxLen] = encodedLengthRange(versionByteName);
  return encoded.length >= minLen && encoded.length <= maxLen;
}
function strkeyFormatError(versionByteName, encoded) {
  if (!hasVersionByteName(versionByteName)) {
    return new Error(
      `${versionByteName} is not a valid version byte name. Expected one of ${Object.keys(versionBytes).join(", ")}`
    );
  }
  const [minLen, maxLen] = encodedLengthRange(versionByteName);
  return new Error(
    `invalid encoded string length: expected ${minLen === maxLen ? minLen : `${minLen}-${maxLen}`}, got ${encoded.length}`
  );
}
function assertSignedPayloadFraming(data) {
  if (data.length < 32 + 4) {
    throw new Error("signed payload: too short to carry a payload length");
  }
  const declared = new DataView(
    data.buffer,
    data.byteOffset,
    data.byteLength
  ).getUint32(32);
  if (declared < 1 || declared > 64) {
    throw new Error(`signed payload: declared length ${declared} outside 1-64`);
  }
  const framed = 32 + 4 + Math.ceil(declared / 4) * 4;
  if (data.length !== framed) {
    throw new Error(
      `signed payload: declared length ${declared} needs ${framed} bytes, got ${data.length}`
    );
  }
  for (let i = 32 + 4 + declared; i < data.length; i++) {
    if (data[i] !== 0) {
      throw new Error("signed payload: non-zero padding");
    }
  }
}
function assertClaimableBalanceDiscriminant(data) {
  if (data[0] !== 0) {
    throw new Error(
      `claimable balance: unknown discriminant ${data[0]}, expected 0 (CLAIMABLE_BALANCE_ID_TYPE_V0)`
    );
  }
}
function isValid(versionByteName, encoded) {
  if (typeof encoded !== "string") {
    return false;
  }
  if (!hasValidStrkeyFormat(versionByteName, encoded)) {
    return false;
  }
  if (strkeyTypes[encoded[0]] !== versionByteName) {
    return false;
  }
  let decoded;
  try {
    decoded = decodeCheck(versionByteName, encoded);
  } catch {
    return false;
  }
  switch (versionByteName) {
    case "ed25519PublicKey":
    // falls through
    case "ed25519SecretSeed":
    // falls through
    case "preAuthTx":
    // falls through
    case "sha256Hash":
    // falls through
    case "contract":
    case "liquidityPool":
      return decoded.length === 32;
    case "claimableBalance":
      return decoded.length === 32 + 1;
    // +1 byte for discriminant
    case "med25519PublicKey":
    case "muxedContract":
      return decoded.length === 40;
    // +8 bytes for the ID
    case "signedPayload":
      return true;
    default:
      return false;
  }
}
function decodeCheck(versionByteName, encoded) {
  if (typeof encoded !== "string") {
    throw new TypeError("encoded argument must be of type String");
  }
  if (!hasValidStrkeyFormat(versionByteName, encoded)) {
    throw strkeyFormatError(versionByteName, encoded);
  }
  const decoded = fromBase322(encoded, { padding: false });
  const versionByte = decoded[0];
  const payload = decoded.slice(0, -2);
  const data = payload.slice(1);
  const checksum = decoded.slice(-2);
  if (encoded !== toBase322(decoded)) {
    throw new Error("invalid encoded string");
  }
  const expectedVersion = versionBytes[versionByteName];
  if (versionByte !== expectedVersion) {
    throw new Error(
      `invalid version byte. expected ${expectedVersion}, got ${versionByte}`
    );
  }
  const expectedChecksum = calculateChecksum(payload);
  if (!verifyChecksum(expectedChecksum, checksum)) {
    throw new Error(`invalid checksum`);
  }
  if (versionByteName === "signedPayload") {
    assertSignedPayloadFraming(data);
  }
  if (versionByteName === "claimableBalance") {
    assertClaimableBalanceDiscriminant(data);
  }
  return data;
}
function encodeCheck(versionByteName, data) {
  if (data === null || data === void 0) {
    throw new Error("cannot encode null data");
  }
  if (!hasVersionByteName(versionByteName)) {
    throw new Error(
      `${versionByteName} is not a valid version byte name. Expected one of ${Object.keys(versionBytes).join(", ")}`
    );
  }
  const versionByte = versionBytes[versionByteName];
  const payload = concatUint8Arrays([Uint8Array.of(versionByte), data]);
  const unencoded = concatUint8Arrays([payload, calculateChecksum(payload)]);
  return toBase322(unencoded);
}
function calculateChecksum(payload) {
  const crcTable = [
    0,
    4129,
    8258,
    12387,
    16516,
    20645,
    24774,
    28903,
    33032,
    37161,
    41290,
    45419,
    49548,
    53677,
    57806,
    61935,
    4657,
    528,
    12915,
    8786,
    21173,
    17044,
    29431,
    25302,
    37689,
    33560,
    45947,
    41818,
    54205,
    50076,
    62463,
    58334,
    9314,
    13379,
    1056,
    5121,
    25830,
    29895,
    17572,
    21637,
    42346,
    46411,
    34088,
    38153,
    58862,
    62927,
    50604,
    54669,
    13907,
    9842,
    5649,
    1584,
    30423,
    26358,
    22165,
    18100,
    46939,
    42874,
    38681,
    34616,
    63455,
    59390,
    55197,
    51132,
    18628,
    22757,
    26758,
    30887,
    2112,
    6241,
    10242,
    14371,
    51660,
    55789,
    59790,
    63919,
    35144,
    39273,
    43274,
    47403,
    23285,
    19156,
    31415,
    27286,
    6769,
    2640,
    14899,
    10770,
    56317,
    52188,
    64447,
    60318,
    39801,
    35672,
    47931,
    43802,
    27814,
    31879,
    19684,
    23749,
    11298,
    15363,
    3168,
    7233,
    60846,
    64911,
    52716,
    56781,
    44330,
    48395,
    36200,
    40265,
    32407,
    28342,
    24277,
    20212,
    15891,
    11826,
    7761,
    3696,
    65439,
    61374,
    57309,
    53244,
    48923,
    44858,
    40793,
    36728,
    37256,
    33193,
    45514,
    41451,
    53516,
    49453,
    61774,
    57711,
    4224,
    161,
    12482,
    8419,
    20484,
    16421,
    28742,
    24679,
    33721,
    37784,
    41979,
    46042,
    49981,
    54044,
    58239,
    62302,
    689,
    4752,
    8947,
    13010,
    16949,
    21012,
    25207,
    29270,
    46570,
    42443,
    38312,
    34185,
    62830,
    58703,
    54572,
    50445,
    13538,
    9411,
    5280,
    1153,
    29798,
    25671,
    21540,
    17413,
    42971,
    47098,
    34713,
    38840,
    59231,
    63358,
    50973,
    55100,
    9939,
    14066,
    1681,
    5808,
    26199,
    30326,
    17941,
    22068,
    55628,
    51565,
    63758,
    59695,
    39368,
    35305,
    47498,
    43435,
    22596,
    18533,
    30726,
    26663,
    6336,
    2273,
    14466,
    10403,
    52093,
    56156,
    60223,
    64286,
    35833,
    39896,
    43963,
    48026,
    19061,
    23124,
    27191,
    31254,
    2801,
    6864,
    10931,
    14994,
    64814,
    60687,
    56684,
    52557,
    48554,
    44427,
    40424,
    36297,
    31782,
    27655,
    23652,
    19525,
    15522,
    11395,
    7392,
    3265,
    61215,
    65342,
    53085,
    57212,
    44955,
    49082,
    36825,
    40952,
    28183,
    32310,
    20053,
    24180,
    11923,
    16050,
    3793,
    7920
  ];
  let crc16 = 0;
  for (let i = 0; i < payload.length; i += 1) {
    const byte = payload[i];
    if (byte === void 0) {
      continue;
    }
    const lookupIndex = crc16 >> 8 ^ byte;
    crc16 = crc16 << 8 ^ (crcTable[lookupIndex] ?? 0);
    crc16 &= 65535;
  }
  const checksum = new Uint8Array(2);
  checksum[0] = crc16 & 255;
  checksum[1] = crc16 >> 8 & 255;
  return checksum;
}
function packMuxedContract(contractId, id) {
  assertBigIntFits(id, false, 64, "MuxedContract.id");
  const raw = new Uint8Array(40);
  raw.set(contractId, 0);
  new DataView(raw.buffer).setBigUint64(32, id);
  return raw;
}
function unpackMuxedContract(raw) {
  return {
    contractId: raw.subarray(0, 32),
    id: new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getBigUint64(
      32
    )
  };
}
var versionBytes, strkeyTypes, StrKey;
var init_strkey = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/strkey.js"() {
    init_uint8array_extras();
    init_base322();
    init_checksum();
    init_bigint_parts();
    versionBytes = {
      ed25519PublicKey: 6 << 3,
      // G (when encoded in base32)
      ed25519SecretSeed: 18 << 3,
      // S
      med25519PublicKey: 12 << 3,
      // M
      preAuthTx: 19 << 3,
      // T
      sha256Hash: 23 << 3,
      // X
      signedPayload: 15 << 3,
      // P
      contract: 2 << 3,
      // C
      liquidityPool: 11 << 3,
      // L
      claimableBalance: 1 << 3,
      // B
      muxedContract: 22 << 3
      // W
    };
    strkeyTypes = {
      G: "ed25519PublicKey",
      S: "ed25519SecretSeed",
      M: "med25519PublicKey",
      T: "preAuthTx",
      X: "sha256Hash",
      P: "signedPayload",
      C: "contract",
      L: "liquidityPool",
      B: "claimableBalance",
      W: "muxedContract"
    };
    StrKey = class {
      static types = strkeyTypes;
      /**
       * Encodes `data` to strkey ed25519 public key.
       *
       * @param data - raw data to encode
       */
      static encodeEd25519PublicKey(data) {
        return encodeCheck("ed25519PublicKey", data);
      }
      /**
       * Decodes strkey ed25519 public key to raw data.
       *
       * If the parameter is a muxed account key ("M..."), this will only encode it
       * as a basic Ed25519 key (as if in "G..." format).
       *
       * @param data - "G..." (or "M...") key representation to decode
       */
      static decodeEd25519PublicKey(data) {
        return decodeCheck("ed25519PublicKey", data);
      }
      /**
       * Returns true if the given Stellar public key is a valid ed25519 public key.
       *
       * @param publicKey - public key to check
       */
      static isValidEd25519PublicKey(publicKey) {
        return isValid("ed25519PublicKey", publicKey);
      }
      /**
       * Encodes data to strkey ed25519 seed.
       *
       * @param data - data to encode
       */
      static encodeEd25519SecretSeed(data) {
        return encodeCheck("ed25519SecretSeed", data);
      }
      /**
       * Decodes strkey ed25519 seed to raw data.
       *
       * @param address - data to decode
       */
      static decodeEd25519SecretSeed(address) {
        return decodeCheck("ed25519SecretSeed", address);
      }
      /**
       * Returns true if the given Stellar secret key is a valid ed25519 secret seed.
       *
       * @param seed - seed to check
       */
      static isValidEd25519SecretSeed(seed) {
        return isValid("ed25519SecretSeed", seed);
      }
      /**
       * Encodes data to strkey med25519 public key.
       *
       * @param data - data to encode
       */
      static encodeMed25519PublicKey(data) {
        return encodeCheck("med25519PublicKey", data);
      }
      /**
       * Decodes strkey med25519 public key to raw data.
       *
       * @param address - data to decode
       */
      static decodeMed25519PublicKey(address) {
        return decodeCheck("med25519PublicKey", address);
      }
      /**
       * Returns true if the given Stellar public key is a valid med25519 public key.
       *
       * @param publicKey - public key to check
       */
      static isValidMed25519PublicKey(publicKey) {
        return isValid("med25519PublicKey", publicKey);
      }
      /**
       * Encodes data to strkey preAuthTx.
       *
       * @param data - data to encode
       */
      static encodePreAuthTx(data) {
        return encodeCheck("preAuthTx", data);
      }
      /**
       * Decodes strkey PreAuthTx to raw data.
       *
       * @param address - data to decode
       */
      static decodePreAuthTx(address) {
        return decodeCheck("preAuthTx", address);
      }
      /**
       * Encodes data to strkey sha256 hash.
       *
       * @param data - data to encode
       */
      static encodeSha256Hash(data) {
        return encodeCheck("sha256Hash", data);
      }
      /**
       * Decodes strkey sha256 hash to raw data.
       *
       * @param address - data to decode
       */
      static decodeSha256Hash(address) {
        return decodeCheck("sha256Hash", address);
      }
      /**
       * Encodes raw data to strkey signed payload (P...).
       *
       * @param data - data to encode
       */
      static encodeSignedPayload(data) {
        return encodeCheck("signedPayload", data);
      }
      /**
       * Decodes strkey signed payload (P...) to raw data.
       *
       * @param address - address to decode
       */
      static decodeSignedPayload(address) {
        return decodeCheck("signedPayload", address);
      }
      /**
       * Checks validity of alleged signed payload (P...) strkey address.
       *
       * @param address - signer key to check
       */
      static isValidSignedPayload(address) {
        return isValid("signedPayload", address);
      }
      /**
       * Encodes raw data to strkey contract (C...).
       *
       * @param data - data to encode
       */
      static encodeContract(data) {
        return encodeCheck("contract", data);
      }
      /**
       * Decodes strkey contract (C...) to raw data.
       *
       * @param address - address to decode
       */
      static decodeContract(address) {
        return decodeCheck("contract", address);
      }
      /**
       * Checks validity of alleged contract (C...) strkey address.
       *
       * @param address - signer key to check
       */
      static isValidContract(address) {
        return isValid("contract", address);
      }
      /**
       * Encodes raw data to strkey claimable balance (B...).
       *
       * @param data - data to encode
       */
      static encodeClaimableBalance(data) {
        return encodeCheck("claimableBalance", data);
      }
      /**
       * Decodes strkey claimable balance (B...) to raw data.
       *
       * @param address - balance to decode
       */
      static decodeClaimableBalance(address) {
        return decodeCheck("claimableBalance", address);
      }
      /**
       * Checks validity of alleged claimable balance (B...) strkey address.
       *
       * @param address - balance to check
       */
      static isValidClaimableBalance(address) {
        return isValid("claimableBalance", address);
      }
      /**
       * Encodes raw data to strkey muxed contract (W...): the 32-byte contract ID
       * followed by the 8-byte big-endian mux ID.
       *
       * @param data - data to encode
       */
      static encodeMuxedContract(data) {
        return encodeCheck("muxedContract", data);
      }
      /**
       * Decodes strkey muxed contract (W...) to raw data.
       *
       * @param address - address to decode
       */
      static decodeMuxedContract(address) {
        return decodeCheck("muxedContract", address);
      }
      /**
       * Checks validity of alleged muxed contract (W...) strkey address.
       *
       * @param address - address to check
       */
      static isValidMuxedContract(address) {
        return isValid("muxedContract", address);
      }
      /**
       * Encodes raw data to strkey liquidity pool (L...).
       *
       * @param data - data to encode
       */
      static encodeLiquidityPool(data) {
        return encodeCheck("liquidityPool", data);
      }
      /**
       * Decodes strkey liquidity pool (L...) to raw data.
       *
       * @param address - address to decode
       */
      static decodeLiquidityPool(address) {
        return decodeCheck("liquidityPool", address);
      }
      /**
       * Checks validity of alleged liquidity pool (L...) strkey address.
       *
       * @param address - pool to check
       */
      static isValidLiquidityPool(address) {
        return isValid("liquidityPool", address);
      }
      /**
       * Returns the strkey type based on the prefix of the given strkey address,
       * or undefined if the prefix is invalid.
       *
       * @param address - the strkey address to check
       */
      static getVersionByteForPrefix(address) {
        if (address.length < 1) {
          return void 0;
        }
        const prefix = address[0];
        return strkeyTypes[prefix];
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/to-json.js
function walkToJson(wire, schema) {
  const override = schema.name ? OVERRIDES.get(schema.name) : void 0;
  if (override) return override.toJson(wire);
  const s = schema;
  switch (s.kind) {
    case "bool":
      return wire;
    case "void":
      return null;
    case "int32":
    case "uint32":
      return wire;
    case "float":
    case "double":
      return wire;
    case "int64":
    case "uint64":
      return wire.toString();
    case "string":
      return wire.toJson();
    case "opaque":
    case "varOpaque":
      return uint8ArrayToHex(wire);
    case "enum": {
      const e = s;
      const name = e.nameByValue.get(wire);
      if (name === void 0) {
        throw new XdrError(
          `${schema.name ?? "enum"}: unknown enum value ${String(wire)}`
        );
      }
      return enumJsonNames(e.memberPrefix, e.nameByValue).bySource.get(name) ?? name;
    }
    case "option":
      return wire === null ? null : walkToJson(wire, s.element);
    case "array":
    case "fixedArray":
      return wire.map((v) => walkToJson(v, s.element));
    case "struct": {
      const rec = wire;
      const out = {};
      for (const [k, fieldSchema] of s.entries) {
        out[structFieldJsonName(k)] = walkToJson(rec[k], fieldSchema);
      }
      return out;
    }
    case "union": {
      const rec = wire;
      const disc = rec[s.switchKey];
      const matched = s.cases.find((c) => c.discriminant === disc);
      if (matched === void 0) {
        if (s.defaultArm !== void 0) {
          throw new XdrError(
            `${schema.name ?? "union"}: default arms are not supported in JSON`
          );
        }
        throw new XdrError(
          `${schema.name ?? "union"}: no case for discriminator ${String(disc)}`
        );
      }
      const arm = matched.arm;
      const names = unionCaseNames(s);
      const jsonKey = names.bySource.get(matched.name) ?? matched.name;
      if (isFieldArm2(arm)) {
        return {
          [jsonKey]: walkToJson(rec[arm.name], arm.schema)
        };
      }
      return jsonKey;
    }
    case "lazy":
      return walkToJson(wire, s.getSchema());
    default:
      throw new XdrError(
        `${schema.name ?? schema.kind}: toJson unsupported for kind ${schema.kind}`
      );
  }
}
function walkFromJson(json, schema) {
  const override = schema.name ? OVERRIDES.get(schema.name) : void 0;
  if (override) return override.fromJson(json);
  const s = schema;
  switch (s.kind) {
    case "bool":
      assertJsonType(json, "boolean", schema);
      return json;
    case "void":
      return void 0;
    case "int32":
    case "uint32": {
      assertJsonType(json, "number", schema);
      const value = json;
      const signed = s.kind === "int32";
      const min = signed ? -2147483648 : 0;
      const max = signed ? 2 ** 31 - 1 : 2 ** 32 - 1;
      if (!Number.isInteger(value) || value < min || value > max) {
        throw new XdrError(
          `${schema.name ?? s.kind}: value ${value} is not a valid ${s.kind}`
        );
      }
      return value;
    }
    case "float":
    case "double":
      assertJsonType(json, "number", schema);
      return json;
    case "int64":
    case "uint64": {
      assertJsonType(json, "string", schema);
      assertDecimalDigitBudget(json, 64, schema.name ?? s.kind);
      assertDecimalString(json, schema.name ?? s.kind);
      let value;
      try {
        value = BigInt(json);
      } catch {
        throw new XdrError(
          `${schema.name ?? s.kind}: "${json}" is not a valid ${s.kind}`
        );
      }
      assertBigIntFits(value, s.kind === "int64", 64, schema.name ?? s.kind);
      return value;
    }
    case "string": {
      assertJsonType(json, "string", schema);
      const str = XdrString.fromJson(json);
      if (str.length > s.maxLength) {
        throw new XdrError(
          `${schema.name ?? "string"}: length ${str.length} exceeds max ${s.maxLength}`
        );
      }
      return str;
    }
    case "opaque":
    case "varOpaque": {
      assertJsonType(json, "string", schema);
      let bytes;
      try {
        bytes = hexToUint8Array(json);
      } catch {
        throw new XdrError(`${schema.name ?? s.kind}: expected a hex string`);
      }
      if (s.kind === "opaque" && bytes.length !== s.length) {
        throw new XdrError(
          `${schema.name ?? "opaque"}: expected ${s.length} byte(s), got ${bytes.length}`
        );
      }
      if (s.kind === "varOpaque" && bytes.length > s.maxLength) {
        throw new XdrError(
          `${schema.name ?? "varOpaque"}: length ${bytes.length} exceeds max ${s.maxLength}`
        );
      }
      return bytes;
    }
    case "enum": {
      const e = s;
      assertJsonType(json, "string", schema);
      const target = json;
      const names = enumJsonNames(e.memberPrefix, e.nameByValue);
      const sourceName = names.byJson.get(target);
      if (sourceName !== void 0) {
        for (const [value, name] of e.nameByValue) {
          if (name === sourceName) return value;
        }
      }
      throw new XdrError(
        `${schema.name ?? "enum"}: unknown enum name ${target}`
      );
    }
    case "option":
      return json === null ? null : walkFromJson(json, s.element);
    case "array": {
      if (!Array.isArray(json)) {
        throw new XdrError(
          `${schema.name ?? "array"}: expected JSON array, got ${typeof json}`
        );
      }
      if (json.length > s.maxLength) {
        throw new XdrError(
          `${schema.name ?? "array"}: length ${json.length} exceeds max ${s.maxLength}`
        );
      }
      return json.map((v) => walkFromJson(v, s.element));
    }
    case "fixedArray": {
      if (!Array.isArray(json)) {
        throw new XdrError(
          `${schema.name ?? "fixedArray"}: expected JSON array, got ${typeof json}`
        );
      }
      if (json.length !== s.length) {
        throw new XdrError(
          `${schema.name ?? "fixedArray"}: expected length ${s.length}, got ${json.length}`
        );
      }
      return json.map((v) => walkFromJson(v, s.element));
    }
    case "struct": {
      if (!isPlainObject2(json)) {
        throw new XdrError(`${schema.name ?? "struct"}: expected JSON object`);
      }
      const rec = json;
      const out = {};
      const accepted = acceptedStructJsonKeys(s.entries);
      for (const key of Object.keys(rec)) {
        if (!accepted.has(key)) {
          throw new XdrError(
            `${schema.name ?? "struct"}: unknown field ${key}`
          );
        }
      }
      for (const [k, fieldSchema] of s.entries) {
        const snake = structFieldJsonName(k);
        const legacy = legacyStructFieldJsonName(k);
        if (legacy !== void 0 && Object.hasOwn(rec, snake) && Object.hasOwn(rec, legacy)) {
          throw new XdrError(
            `${schema.name ?? "struct"}: field ${k} given as both ${snake} and ${legacy}`
          );
        }
        const lookupKey = Object.hasOwn(rec, snake) ? snake : legacy !== void 0 && Object.hasOwn(rec, legacy) ? legacy : void 0;
        if (lookupKey === void 0) {
          if (unwrapLazy(fieldSchema).kind === "option") {
            out[k] = null;
            continue;
          }
          throw new XdrError(
            `${schema.name ?? "struct"}: missing field ${snake}`
          );
        }
        out[k] = walkFromJson(rec[lookupKey], fieldSchema);
      }
      return out;
    }
    case "union":
      return unionFromJson(json, s);
    case "lazy":
      return walkFromJson(json, s.getSchema());
    default:
      throw new XdrError(
        `${schema.name ?? schema.kind}: fromJson unsupported for kind ${schema.kind}`
      );
  }
}
function unionFromJson(json, schema) {
  let jsonKey;
  let payload;
  if (typeof json === "string") {
    jsonKey = json;
  } else if (isPlainObject2(json)) {
    const keys = Object.keys(json);
    if (keys.length !== 1) {
      throw new XdrError(
        `${schema.name ?? "union"}: expected single-key object, got ${keys.length}`
      );
    }
    jsonKey = keys[0];
    payload = json[jsonKey];
  } else {
    throw new XdrError(
      `${schema.name ?? "union"}: expected string or single-key object`
    );
  }
  const names = unionCaseNames(schema);
  const sourceName = names.byJson.get(jsonKey);
  const matched = sourceName === void 0 ? void 0 : schema.cases.find((c) => c.name === sourceName);
  if (matched === void 0) {
    if (schema.defaultArm !== void 0) {
      throw new XdrError(
        `${schema.name ?? "union"}: default arms are not supported in JSON`
      );
    }
    throw new XdrError(`${schema.name ?? "union"}: unknown case ${jsonKey}`);
  }
  const arm = matched.arm;
  const discriminant = matched.discriminant;
  const out = { [schema.switchKey]: discriminant };
  if (isFieldArm2(arm)) {
    if (payload === void 0) {
      throw new XdrError(
        `${schema.name ?? "union"}.${jsonKey}: missing arm payload`
      );
    }
    out[arm.name] = walkFromJson(payload, arm.schema);
  } else if (payload !== void 0 && payload !== null) {
    throw new XdrError(
      `${schema.name ?? "union"}.${jsonKey}: unexpected payload for void arm`
    );
  }
  return out;
}
function isFieldArm2(arm) {
  return typeof arm === "object" && arm !== null && "schema" in arm;
}
function unwrapLazy(schema) {
  let s = schema;
  while (s.kind === "lazy") {
    s = s.getSchema();
  }
  return s;
}
function assertJsonType(json, expected, schema) {
  if (typeof json !== expected) {
    throw new XdrError(
      `${schema.name ?? schema.kind}: expected JSON ${expected}, got ${typeof json}`
    );
  }
}
function isPlainObject2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Uint8Array);
}
function asDataView(bytes) {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}
function med25519ToStrkey(w) {
  assertBigIntFits(w.id, false, 64, "MuxedEd25519Account.id");
  const payload = new Uint8Array(40);
  payload.set(w.ed25519, 0);
  asDataView(payload).setBigUint64(32, w.id);
  return StrKey.encodeMed25519PublicKey(payload);
}
function med25519FromStrkey(json) {
  const raw = StrKey.decodeMed25519PublicKey(json);
  return {
    id: asDataView(raw).getBigUint64(32),
    ed25519: raw.subarray(0, 32)
  };
}
function muxedContractToStrkey(w) {
  return StrKey.encodeMuxedContract(packMuxedContract(w.contractId, w.id));
}
function muxedContractFromStrkey(json) {
  return unpackMuxedContract(StrKey.decodeMuxedContract(json));
}
function signedPayloadToStrkey(w) {
  const buf = new Uint8Array(32 + 4 + roundUp4(w.payload.length));
  buf.set(w.ed25519, 0);
  asDataView(buf).setUint32(32, w.payload.length);
  buf.set(w.payload, 36);
  return StrKey.encodeSignedPayload(buf);
}
function signedPayloadFromStrkey(json) {
  const raw = StrKey.decodeSignedPayload(json);
  return {
    ed25519: raw.subarray(0, 32),
    payload: raw.subarray(36, 36 + asDataView(raw).getUint32(32))
  };
}
function trimTrailingZeros(bytes, minLen) {
  let end = bytes.length;
  while (end > minLen && bytes[end - 1] === 0) end -= 1;
  return end === bytes.length ? bytes : bytes.slice(0, end);
}
function padRightZeros(bytes, length) {
  if (bytes.length >= length) return bytes;
  const out = new Uint8Array(length);
  out.set(bytes);
  return out;
}
function roundUp4(n) {
  return n + (4 - n % 4) % 4;
}
var OVERRIDES, MED25519_OVERRIDE;
var init_to_json = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/to-json.js"() {
    init_uint8array_extras();
    init_js_xdr();
    init_xdr_string();
    init_json_names();
    init_bigint_parts();
    init_strkey();
    OVERRIDES = /* @__PURE__ */ new Map();
    OVERRIDES.set("PublicKey", {
      toJson(wire) {
        const w = wire;
        if (w.type !== 0) {
          throw new XdrError(
            `PublicKey: unsupported variant ${w.type} for JSON output`
          );
        }
        return StrKey.encodeEd25519PublicKey(w.ed25519);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("PublicKey: expected G-strkey string");
        }
        return {
          type: 0,
          ed25519: StrKey.decodeEd25519PublicKey(json)
        };
      }
    });
    OVERRIDES.set("MuxedAccount", {
      toJson(wire) {
        const w = wire;
        if (w.type === 0) {
          return StrKey.encodeEd25519PublicKey(w.ed25519);
        }
        return med25519ToStrkey(w.med25519);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("MuxedAccount: expected strkey string");
        }
        if (json.startsWith("G")) {
          return {
            type: 0,
            ed25519: StrKey.decodeEd25519PublicKey(json)
          };
        }
        if (json.startsWith("M")) {
          return { type: 256, med25519: med25519FromStrkey(json) };
        }
        throw new XdrError(`MuxedAccount: unsupported strkey prefix in ${json}`);
      }
    });
    MED25519_OVERRIDE = {
      toJson(wire) {
        return med25519ToStrkey(wire);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("med25519 account: expected M-strkey string");
        }
        return med25519FromStrkey(json);
      }
    };
    OVERRIDES.set("MuxedEd25519Account", MED25519_OVERRIDE);
    OVERRIDES.set("MuxedAccountMed25519", MED25519_OVERRIDE);
    OVERRIDES.set("MuxedContract", {
      toJson(wire) {
        return muxedContractToStrkey(wire);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("MuxedContract: expected W-strkey string");
        }
        return muxedContractFromStrkey(json);
      }
    });
    OVERRIDES.set("SignerKey", {
      toJson(wire) {
        const w = wire;
        switch (w.type) {
          case 0:
            return StrKey.encodeEd25519PublicKey(w.ed25519);
          case 1:
            return StrKey.encodePreAuthTx(w.preAuthTx);
          case 2:
            return StrKey.encodeSha256Hash(w.hashX);
          case 3:
            return signedPayloadToStrkey(w.ed25519SignedPayload);
        }
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("SignerKey: expected strkey string");
        }
        if (json.startsWith("G")) {
          return {
            type: 0,
            ed25519: StrKey.decodeEd25519PublicKey(json)
          };
        }
        if (json.startsWith("T")) {
          return {
            type: 1,
            preAuthTx: StrKey.decodePreAuthTx(json)
          };
        }
        if (json.startsWith("X")) {
          return { type: 2, hashX: StrKey.decodeSha256Hash(json) };
        }
        if (json.startsWith("P")) {
          return { type: 3, ed25519SignedPayload: signedPayloadFromStrkey(json) };
        }
        throw new XdrError(`SignerKey: unsupported strkey prefix in ${json}`);
      }
    });
    OVERRIDES.set("SignerKeyEd25519SignedPayload", {
      toJson(wire) {
        return signedPayloadToStrkey(wire);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError(
            "SignerKeyEd25519SignedPayload: expected P-strkey string"
          );
        }
        return signedPayloadFromStrkey(json);
      }
    });
    OVERRIDES.set("ScAddress", {
      toJson(wire) {
        const w = wire;
        switch (w.type) {
          case 0:
            return StrKey.encodeEd25519PublicKey(w.accountId.ed25519);
          case 1:
            return StrKey.encodeContract(w.contractId);
          case 2:
            return med25519ToStrkey(w.muxedAccount);
          case 3: {
            const cb = w.claimableBalanceId;
            const raw = new Uint8Array(1 + 32);
            raw.set(cb.v0, 1);
            return StrKey.encodeClaimableBalance(raw);
          }
          case 4:
            return StrKey.encodeLiquidityPool(w.liquidityPoolId);
          case 5:
            return muxedContractToStrkey(w.muxedContract);
          default: {
            const unknown = w;
            throw new XdrError(
              `ScAddress: unsupported type ${unknown.type}`
            );
          }
        }
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("ScAddress: expected strkey string");
        }
        if (json.startsWith("G")) {
          return {
            type: 0,
            accountId: {
              type: 0,
              ed25519: StrKey.decodeEd25519PublicKey(json)
            }
          };
        }
        if (json.startsWith("C")) {
          return { type: 1, contractId: StrKey.decodeContract(json) };
        }
        if (json.startsWith("M")) {
          return { type: 2, muxedAccount: med25519FromStrkey(json) };
        }
        if (json.startsWith("B")) {
          const raw = StrKey.decodeClaimableBalance(json);
          return {
            type: 3,
            claimableBalanceId: {
              type: raw[0],
              v0: raw.subarray(1)
            }
          };
        }
        if (json.startsWith("L")) {
          return {
            type: 4,
            liquidityPoolId: StrKey.decodeLiquidityPool(json)
          };
        }
        if (json.startsWith("W")) {
          return { type: 5, muxedContract: muxedContractFromStrkey(json) };
        }
        throw new XdrError(`ScAddress: unsupported strkey prefix in ${json}`);
      }
    });
    OVERRIDES.set("ClaimableBalanceId", {
      toJson(wire) {
        const w = wire;
        const raw = new Uint8Array(1 + 32);
        raw.set(w.v0, 1);
        return StrKey.encodeClaimableBalance(raw);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("ClaimableBalanceId: expected B-strkey string");
        }
        const raw = StrKey.decodeClaimableBalance(json);
        return { type: raw[0], v0: raw.subarray(1) };
      }
    });
    OVERRIDES.set("PoolId", {
      toJson(wire) {
        return StrKey.encodeLiquidityPool(wire);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("PoolId: expected L-strkey string");
        }
        return StrKey.decodeLiquidityPool(json);
      }
    });
    OVERRIDES.set("ContractId", {
      toJson(wire) {
        return StrKey.encodeContract(wire);
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("ContractId: expected C-strkey string");
        }
        return StrKey.decodeContract(json);
      }
    });
    OVERRIDES.set("AssetCode4", {
      toJson(wire) {
        return new XdrString(trimTrailingZeros(wire, 0)).toJson();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("AssetCode4: expected escaped-string JSON");
        }
        return padRightZeros(XdrString.fromJson(json).bytes, 4);
      }
    });
    OVERRIDES.set("AssetCode12", {
      toJson(wire) {
        return new XdrString(trimTrailingZeros(wire, 5)).toJson();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("AssetCode12: expected escaped-string JSON");
        }
        const bytes = XdrString.fromJson(json).bytes;
        if (bytes.length < 5) {
          throw new XdrError(
            "AssetCode12: code must be at least 5 bytes; use AssetCode4 for shorter codes"
          );
        }
        return padRightZeros(bytes, 12);
      }
    });
    OVERRIDES.set("AssetCode", {
      toJson(wire) {
        const w = wire;
        return w.assetCode4 !== void 0 ? new XdrString(trimTrailingZeros(w.assetCode4, 0)).toJson() : new XdrString(
          trimTrailingZeros(w.assetCode12, 5)
        ).toJson();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("AssetCode: expected escaped-string JSON");
        }
        const bytes = XdrString.fromJson(json).bytes;
        return bytes.length <= 4 ? { type: 1, assetCode4: padRightZeros(bytes, 4) } : { type: 2, assetCode12: padRightZeros(bytes, 12) };
      }
    });
    OVERRIDES.set("Int128Parts", {
      toJson(wire) {
        return partsTo128BigInt(wire, true).toString();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("Int128Parts: expected decimal string");
        }
        assertDecimalDigitBudget(json, 128, "Int128Parts");
        assertDecimalString(json, "Int128Parts");
        const value = BigInt(json);
        assertBigIntFits(value, true, 128, "Int128Parts");
        return bigIntTo128Parts(value, true);
      }
    });
    OVERRIDES.set("Uint128Parts", {
      toJson(wire) {
        return partsTo128BigInt(wire, false).toString();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("Uint128Parts: expected decimal string");
        }
        assertDecimalDigitBudget(json, 128, "Uint128Parts");
        assertDecimalString(json, "Uint128Parts");
        const value = BigInt(json);
        assertBigIntFits(value, false, 128, "Uint128Parts");
        return bigIntTo128Parts(value, false);
      }
    });
    OVERRIDES.set("Int256Parts", {
      toJson(wire) {
        return partsTo256BigInt(wire, true).toString();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("Int256Parts: expected decimal string");
        }
        assertDecimalDigitBudget(json, 256, "Int256Parts");
        assertDecimalString(json, "Int256Parts");
        const value = BigInt(json);
        assertBigIntFits(value, true, 256, "Int256Parts");
        return bigIntTo256Parts(value, true);
      }
    });
    OVERRIDES.set("Uint256Parts", {
      toJson(wire) {
        return partsTo256BigInt(wire, false).toString();
      },
      fromJson(json) {
        if (typeof json !== "string") {
          throw new XdrError("Uint256Parts: expected decimal string");
        }
        assertDecimalDigitBudget(json, 256, "Uint256Parts");
        assertDecimalString(json, "Uint256Parts");
        const value = BigInt(json);
        assertBigIntFits(value, false, 256, "Uint256Parts");
        return bigIntTo256Parts(value, false);
      }
    });
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/xdr-value.js
function describeType(type) {
  if (typeof type === "function") {
    return type.name || "an anonymous function or class";
  }
  if (type === null || type === void 0) return String(type);
  if (typeof type === "object") {
    return `an instance of ${type.constructor?.name || "an anonymous object"}`;
  }
  return typeof type === "string" ? `the string "${type}"` : `the ${typeof type} ${String(type)}`;
}
function assertXdrType(type, fn, needsFromXdrObject = false) {
  if (!type?.schema) {
    throw new TypeError(
      `${fn}: ${describeType(type)} has no static schema, so it is not a usable XDR type. Pass a generated class such as xdr.ScVal, or declare \`static readonly schema\` on a class of your own.`
    );
  }
  if (needsFromXdrObject && typeof type.fromXdrObject !== "function") {
    throw new TypeError(
      `${fn}: ${describeType(type)} has a static schema but no static fromXdrObject, so it can encode but not decode. Declare \`static fromXdrObject(wire)\` on it.`
    );
  }
}
function encodeBytes(bytes, format) {
  switch (format) {
    case "raw":
      return bytes;
    case "hex":
      return uint8ArrayToHex(bytes);
    case "base64":
      return uint8ArrayToBase64(bytes);
    default:
      throw new XdrError(`toXdr: unknown format "${String(format)}"`);
  }
}
function decodeBytes(input, format) {
  if (input instanceof Uint8Array) return input;
  if (typeof input !== "string") {
    throw new TypeError(
      `fromXdr: expected a string or Uint8Array, got ${typeof input}`
    );
  }
  if (format === void 0 || format === "raw") {
    throw new XdrError(
      "fromXdr: string input requires format ('hex' | 'base64')"
    );
  }
  if (format === "hex" || format === "base64") {
    try {
      return format === "hex" ? hexToUint8Array(input) : base64ToUint8Array(input);
    } catch {
      throw new XdrError(`invalid ${format} input`);
    }
  }
  throw new XdrError(`fromXdr: unknown format "${String(format)}"`);
}
var XdrValue;
var init_xdr_value = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/xdr-value.js"() {
    init_uint8array_extras();
    init_base64();
    init_js_xdr();
    init_to_json();
    XdrValue = class _XdrValue {
      toXdr(format = "raw") {
        const ctor = this.constructor;
        if (!ctor.schema) {
          throw new XdrError(`${ctor.name}: missing static schema`);
        }
        const bytes = ctor.schema.encode(this.toXdrObject());
        return encodeBytes(bytes, format);
      }
      toXDR(format = "raw") {
        return encodeBytes(this.toXdr(), format);
      }
      toString() {
        return uint8ArrayToBase64(this.toXdr());
      }
      toJson() {
        const ctor = this.constructor;
        if (!ctor.schema) {
          throw new XdrError(`${ctor.name}: missing static schema`);
        }
        return walkToJson(this.toXdrObject(), ctor.schema);
      }
      /**
       * JavaScript-standard `JSON.stringify` hook — delegates to {@link toJson};
       * call that instead. Without this hook, stringify would throw on bigint
       * fields (`int64`/`uint64`) and dump raw byte internals. To substitute a
       * custom encoding, pass a replacer to `JSON.stringify` (its `this[key]` is
       * the original instance).
       */
      toJSON() {
        return this.toJson();
      }
      // Widened to `XdrValue` (not `this`): polymorphic `this` in parameter
      // position intersects a union's arms to `never`, making equals uncallable
      // on union-typed values (ScVal, Memo, ...). Cross-type calls return false.
      equals(other) {
        if (this === other) return true;
        if (other == null || !(other instanceof _XdrValue)) return false;
        if (this.constructor !== other.constructor) return false;
        return areUint8ArraysEqual(this.toXdr(), other.toXdr());
      }
      static fromXdr(input, format) {
        assertXdrType(this, "fromXdr", true);
        const bytes = decodeBytes(input, format);
        return this.fromXdrObject(this.schema.decode(bytes));
      }
      /**
       * @deprecated Use {@link XdrValue.fromXdr} instead.
       * Deprecated in version v17.0.0
       */
      static fromXDR(input, format) {
        const bytes = decodeBytes(input, format);
        return this.fromXdrObject(this.schema.decode(bytes));
      }
      static validateXdr(input, format) {
        assertXdrType(this, "validateXdr");
        let bytes;
        try {
          bytes = decodeBytes(input, format);
        } catch {
          return false;
        }
        return this.schema.validateXdr(bytes);
      }
      /**
       * @deprecated Use {@link XdrValue.validateXdr} instead.
       * Deprecated in version v17.0.0
       */
      static validateXDR(input, format) {
        let bytes;
        try {
          bytes = decodeBytes(input, format);
        } catch {
          return false;
        }
        return this.schema.validateXdr(bytes);
      }
      static fromJson(json) {
        assertXdrType(this, "fromJson", true);
        return this.fromXdrObject(walkFromJson(json, this.schema));
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/bytes-value.js
function decodeBytesInput(input, encoding) {
  if (input instanceof Uint8Array) return input;
  if (encoding === "ascii") return stringToUint8Array(input);
  return decodeBytes(input, encoding);
}
function encodeBytesOutput(bytes, encoding) {
  if (encoding === "ascii") return uint8ArrayToString(bytes);
  return encodeBytes(bytes, encoding);
}
var BytesValue;
var init_bytes_value = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/bytes-value.js"() {
    init_uint8array_extras();
    init_js_xdr();
    init_xdr_value();
    BytesValue = class extends XdrValue {
      value;
      constructor(value) {
        super();
        const ctor = this.constructor;
        let bytes = decodeBytesInput(value, ctor.encoding);
        if (typeof value === "string" && ctor.padTo !== void 0 && bytes.length < ctor.padTo) {
          const padded = new Uint8Array(ctor.padTo);
          padded.set(bytes);
          bytes = padded;
        }
        if (ctor.byteLength !== void 0 && bytes.length !== ctor.byteLength) {
          throw new XdrError(
            `${ctor.name}: expected ${ctor.byteLength} byte(s), got ${bytes.length}`
          );
        }
        this.value = bytes;
      }
      /**
       * Render the bytes in the class's declared `encoding`.
       *
       * For the XDR wire form regardless of the declared encoding, use
       * {@link XdrValue.toXdr | `toXdr("base64")`}.
       */
      toString() {
        const ctor = this.constructor;
        return encodeBytesOutput(this.value, ctor.encoding);
      }
      toXdrObject() {
        return this.value;
      }
      // `toJson()` is inherited from `XdrValue` — the JSON walker dispatches
      // on schema name. With named-schema codegen for typedef-opaque aliases
      // (Hash, AssetCode4, PoolId, ContractId, …), the walker fires the
      // appropriate override; without one, falls through to the kind-based
      // default (`opaque`/`varOpaque` → hex per SEP-0051).
      toBytes() {
        return this.value;
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/enum-value.js
function withMemberPrefix(schema, memberPrefix) {
  return Object.assign(schema, { memberPrefix });
}
function enumFromValue(className, schema, instances, value) {
  const name = schema.nameByValue.get(value);
  if (name === void 0) {
    throw new XdrError(`${className}: unknown enum value ${value}`);
  }
  return enumFromName(className, instances, name);
}
function enumFromName(className, instances, name) {
  const instance = instances[name];
  if (!(instance instanceof EnumValue)) {
    throw new XdrError(`${className}: unknown name ${name}`);
  }
  return instance;
}
var EnumValue;
var init_enum_value = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/values/enum-value.js"() {
    init_js_xdr();
    init_xdr_value();
    EnumValue = class extends XdrValue {
      name;
      value;
      constructor(name, value) {
        super();
        this.name = name;
        this.value = value;
      }
      toXdrObject() {
        return this.value;
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/public-key-type.js
var PublicKeyType;
var init_public_key_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/public-key-type.js"() {
    init_js_xdr();
    init_enum_value();
    PublicKeyType = class _PublicKeyType extends EnumValue {
      static publicKeyTypeEd25519 = new _PublicKeyType(
        "publicKeyTypeEd25519",
        0
      );
      static schema = enumType("PublicKeyType", {
        publicKeyTypeEd25519: 0
      });
      static fromValue(value) {
        return enumFromValue(
          "PublicKeyType",
          _PublicKeyType.schema,
          _PublicKeyType,
          value
        );
      }
      static fromName(name) {
        return enumFromName("PublicKeyType", _PublicKeyType, name);
      }
      static fromXdrObject(wire) {
        return _PublicKeyType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint256-bytes.js
var Uint256Bytes;
var init_uint256_bytes = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint256-bytes.js"() {
    init_js_xdr();
    init_bytes_value();
    Uint256Bytes = class _Uint256Bytes extends BytesValue {
      static byteLength = 32;
      static encoding = "hex";
      static schema = opaque(32, "Uint256Bytes");
      static fromXdrObject(wire) {
        return new _Uint256Bytes(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/public-key.js
var PublicKeyBase, PublicKeyEd25519, PublicKey;
var init_public_key = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/public-key.js"() {
    init_js_xdr();
    init_xdr_value();
    init_public_key_type();
    init_uint256_bytes();
    PublicKeyBase = class _PublicKeyBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _PublicKeyBase) {
          throw new TypeError(
            "new xdr.PublicKey(...) is not supported: XDR unions are built from per-variant factories. Call xdr.PublicKey.publicKeyTypeEd25519(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union("PublicKey", {
        switchOn: PublicKeyType.schema,
        cases: [
          case_("publicKeyTypeEd25519", 0, field("ed25519", Uint256Bytes.schema))
        ]
      });
      static publicKeyTypeEd25519(ed25519) {
        return new PublicKeyEd25519(ed25519);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new PublicKeyEd25519(Uint256Bytes.fromXdrObject(wire.ed25519));
        }
        throw new XdrError(
          `PublicKey: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete PublicKey variant.
       * Use this instead of `instanceof PublicKey`: the exported `PublicKey` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `PublicKey.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _PublicKeyBase;
      }
    };
    PublicKeyEd25519 = class extends PublicKeyBase {
      type = "publicKeyTypeEd25519";
      ed25519;
      constructor(ed25519) {
        super();
        this.ed25519 = ed25519 instanceof Uint256Bytes ? ed25519 : new Uint256Bytes(ed25519);
      }
      get value() {
        return this.ed25519;
      }
      toXdrObject() {
        return { type: 0, ed25519: this.ed25519.toXdrObject() };
      }
    };
    PublicKey = PublicKeyBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/hash.js
var Hash;
var init_hash = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/hash.js"() {
    init_js_xdr();
    init_bytes_value();
    Hash = class _Hash extends BytesValue {
      static byteLength = 32;
      static encoding = "hex";
      static schema = opaque(32, "Hash");
      static fromXdrObject(wire) {
        return new _Hash(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/crypto-key-type.js
var CryptoKeyType;
var init_crypto_key_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/crypto-key-type.js"() {
    init_js_xdr();
    init_enum_value();
    CryptoKeyType = class _CryptoKeyType extends EnumValue {
      static keyTypeEd25519 = new _CryptoKeyType("keyTypeEd25519", 0);
      static keyTypePreAuthTx = new _CryptoKeyType("keyTypePreAuthTx", 1);
      static keyTypeHashX = new _CryptoKeyType("keyTypeHashX", 2);
      static keyTypeEd25519SignedPayload = new _CryptoKeyType(
        "keyTypeEd25519SignedPayload",
        3
      );
      static keyTypeMuxedEd25519 = new _CryptoKeyType(
        "keyTypeMuxedEd25519",
        256
      );
      static schema = withMemberPrefix(
        enumType("CryptoKeyType", {
          keyTypeEd25519: 0,
          keyTypePreAuthTx: 1,
          keyTypeHashX: 2,
          keyTypeEd25519SignedPayload: 3,
          keyTypeMuxedEd25519: 256
        }),
        "keyType"
      );
      static fromValue(value) {
        return enumFromValue(
          "CryptoKeyType",
          _CryptoKeyType.schema,
          _CryptoKeyType,
          value
        );
      }
      static fromName(name) {
        return enumFromName("CryptoKeyType", _CryptoKeyType, name);
      }
      static fromXdrObject(wire) {
        return _CryptoKeyType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-account-med25519.js
var MuxedAccountMed25519;
var init_muxed_account_med25519 = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-account-med25519.js"() {
    init_js_xdr();
    init_xdr_value();
    init_uint256_bytes();
    MuxedAccountMed25519 = class _MuxedAccountMed25519 extends XdrValue {
      id;
      ed25519;
      static schema = struct(
        "MuxedAccountMed25519",
        {
          id: uint64(),
          ed25519: Uint256Bytes.schema
        }
      );
      constructor(input) {
        super();
        this.id = input.id;
        this.ed25519 = input.ed25519 instanceof Uint256Bytes ? input.ed25519 : new Uint256Bytes(input.ed25519);
      }
      toXdrObject() {
        return {
          id: this.id,
          ed25519: this.ed25519.toXdrObject()
        };
      }
      static fromXdrObject(wire) {
        return new _MuxedAccountMed25519({
          id: wire.id,
          ed25519: Uint256Bytes.fromXdrObject(wire.ed25519)
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-account.js
var MuxedAccountBase, MuxedAccountEd25519, MuxedAccountMuxedEd25519, MuxedAccount;
var init_muxed_account = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-account.js"() {
    init_js_xdr();
    init_xdr_value();
    init_crypto_key_type();
    init_uint256_bytes();
    init_muxed_account_med25519();
    MuxedAccountBase = class _MuxedAccountBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _MuxedAccountBase) {
          throw new TypeError(
            "new xdr.MuxedAccount(...) is not supported: XDR unions are built from per-variant factories. Call xdr.MuxedAccount.keyTypeEd25519(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union("MuxedAccount", {
        switchOn: CryptoKeyType.schema,
        cases: [
          case_("keyTypeEd25519", 0, field("ed25519", Uint256Bytes.schema)),
          case_(
            "keyTypeMuxedEd25519",
            256,
            field("med25519", MuxedAccountMed25519.schema)
          )
        ]
      });
      static keyTypeEd25519(ed25519) {
        return new MuxedAccountEd25519(ed25519);
      }
      static keyTypeMuxedEd25519(med25519) {
        return new MuxedAccountMuxedEd25519(med25519);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new MuxedAccountEd25519(
              Uint256Bytes.fromXdrObject(wire.ed25519)
            );
          case 256:
            return new MuxedAccountMuxedEd25519(
              MuxedAccountMed25519.fromXdrObject(wire.med25519)
            );
        }
        throw new XdrError(
          `MuxedAccount: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete MuxedAccount variant.
       * Use this instead of `instanceof MuxedAccount`: the exported `MuxedAccount` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `MuxedAccount.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _MuxedAccountBase;
      }
    };
    MuxedAccountEd25519 = class extends MuxedAccountBase {
      type = "keyTypeEd25519";
      ed25519;
      constructor(ed25519) {
        super();
        this.ed25519 = ed25519 instanceof Uint256Bytes ? ed25519 : new Uint256Bytes(ed25519);
      }
      get value() {
        return this.ed25519;
      }
      toXdrObject() {
        return { type: 0, ed25519: this.ed25519.toXdrObject() };
      }
    };
    MuxedAccountMuxedEd25519 = class extends MuxedAccountBase {
      type = "keyTypeMuxedEd25519";
      med25519;
      constructor(med25519) {
        super();
        this.med25519 = med25519;
      }
      get value() {
        return this.med25519;
      }
      toXdrObject() {
        return { type: 256, med25519: this.med25519.toXdrObject() };
      }
    };
    MuxedAccount = MuxedAccountBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/claimable-balance-id-type.js
var ClaimableBalanceIdType;
var init_claimable_balance_id_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/claimable-balance-id-type.js"() {
    init_js_xdr();
    init_enum_value();
    ClaimableBalanceIdType = class _ClaimableBalanceIdType extends EnumValue {
      static claimableBalanceIdTypeV0 = new _ClaimableBalanceIdType(
        "claimableBalanceIdTypeV0",
        0
      );
      static schema = enumType("ClaimableBalanceIdType", {
        claimableBalanceIdTypeV0: 0
      });
      static fromValue(value) {
        return enumFromValue(
          "ClaimableBalanceIdType",
          _ClaimableBalanceIdType.schema,
          _ClaimableBalanceIdType,
          value
        );
      }
      static fromName(name) {
        return enumFromName("ClaimableBalanceIdType", _ClaimableBalanceIdType, name);
      }
      static fromXdrObject(wire) {
        return _ClaimableBalanceIdType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/claimable-balance-id.js
var ClaimableBalanceIdBase, ClaimableBalanceIdV0, ClaimableBalanceId;
var init_claimable_balance_id = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/claimable-balance-id.js"() {
    init_js_xdr();
    init_xdr_value();
    init_claimable_balance_id_type();
    init_hash();
    ClaimableBalanceIdBase = class _ClaimableBalanceIdBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _ClaimableBalanceIdBase) {
          throw new TypeError(
            "new xdr.ClaimableBalanceId(...) is not supported: XDR unions are built from per-variant factories. Call xdr.ClaimableBalanceId.claimableBalanceIdTypeV0(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union(
        "ClaimableBalanceId",
        {
          switchOn: ClaimableBalanceIdType.schema,
          cases: [case_("claimableBalanceIdTypeV0", 0, field("v0", Hash.schema))]
        }
      );
      static claimableBalanceIdTypeV0(v0) {
        return new ClaimableBalanceIdV0(v0);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new ClaimableBalanceIdV0(Hash.fromXdrObject(wire.v0));
        }
        throw new XdrError(
          `ClaimableBalanceId: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete ClaimableBalanceId variant.
       * Use this instead of `instanceof ClaimableBalanceId`: the exported `ClaimableBalanceId` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `ClaimableBalanceId.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _ClaimableBalanceIdBase;
      }
    };
    ClaimableBalanceIdV0 = class extends ClaimableBalanceIdBase {
      type = "claimableBalanceIdTypeV0";
      v0;
      constructor(v0) {
        super();
        this.v0 = v0 instanceof Hash ? v0 : new Hash(v0);
      }
      get value() {
        return this.v0;
      }
      toXdrObject() {
        return { type: 0, v0: this.v0.toXdrObject() };
      }
    };
    ClaimableBalanceId = ClaimableBalanceIdBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/pool-id.js
var PoolId;
var init_pool_id = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/pool-id.js"() {
    init_js_xdr();
    init_bytes_value();
    PoolId = class _PoolId extends BytesValue {
      static byteLength = 32;
      static encoding = "hex";
      static schema = opaque(32, "PoolId");
      static fromXdrObject(wire) {
        return new _PoolId(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-address-type.js
var ScAddressType;
var init_sc_address_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-address-type.js"() {
    init_js_xdr();
    init_enum_value();
    ScAddressType = class _ScAddressType extends EnumValue {
      static scAddressTypeAccount = new _ScAddressType(
        "scAddressTypeAccount",
        0
      );
      static scAddressTypeContract = new _ScAddressType(
        "scAddressTypeContract",
        1
      );
      static scAddressTypeMuxedAccount = new _ScAddressType(
        "scAddressTypeMuxedAccount",
        2
      );
      static scAddressTypeClaimableBalance = new _ScAddressType(
        "scAddressTypeClaimableBalance",
        3
      );
      static scAddressTypeLiquidityPool = new _ScAddressType(
        "scAddressTypeLiquidityPool",
        4
      );
      static scAddressTypeMuxedContract = new _ScAddressType(
        "scAddressTypeMuxedContract",
        5
      );
      static schema = withMemberPrefix(
        enumType("ScAddressType", {
          scAddressTypeAccount: 0,
          scAddressTypeContract: 1,
          scAddressTypeMuxedAccount: 2,
          scAddressTypeClaimableBalance: 3,
          scAddressTypeLiquidityPool: 4,
          scAddressTypeMuxedContract: 5
        }),
        "scAddressType"
      );
      static fromValue(value) {
        return enumFromValue(
          "ScAddressType",
          _ScAddressType.schema,
          _ScAddressType,
          value
        );
      }
      static fromName(name) {
        return enumFromName("ScAddressType", _ScAddressType, name);
      }
      static fromXdrObject(wire) {
        return _ScAddressType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-id.js
var ContractId;
var init_contract_id = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-id.js"() {
    init_js_xdr();
    init_bytes_value();
    ContractId = class _ContractId extends BytesValue {
      static byteLength = 32;
      static encoding = "hex";
      static schema = opaque(32, "ContractId");
      static fromXdrObject(wire) {
        return new _ContractId(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-ed25519-account.js
var MuxedEd25519Account;
var init_muxed_ed25519_account = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-ed25519-account.js"() {
    init_js_xdr();
    init_xdr_value();
    init_uint256_bytes();
    MuxedEd25519Account = class _MuxedEd25519Account extends XdrValue {
      id;
      ed25519;
      static schema = struct(
        "MuxedEd25519Account",
        {
          id: uint64(),
          ed25519: Uint256Bytes.schema
        }
      );
      constructor(input) {
        super();
        this.id = input.id;
        this.ed25519 = input.ed25519 instanceof Uint256Bytes ? input.ed25519 : new Uint256Bytes(input.ed25519);
      }
      toXdrObject() {
        return {
          id: this.id,
          ed25519: this.ed25519.toXdrObject()
        };
      }
      static fromXdrObject(wire) {
        return new _MuxedEd25519Account({
          id: wire.id,
          ed25519: Uint256Bytes.fromXdrObject(wire.ed25519)
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-contract.js
var MuxedContract;
var init_muxed_contract = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/muxed-contract.js"() {
    init_js_xdr();
    init_xdr_value();
    init_contract_id();
    MuxedContract = class _MuxedContract extends XdrValue {
      id;
      contractId;
      static schema = struct("MuxedContract", {
        id: uint64(),
        contractId: ContractId.schema
      });
      constructor(input) {
        super();
        this.id = input.id;
        this.contractId = input.contractId;
      }
      toXdrObject() {
        return {
          id: this.id,
          contractId: this.contractId.toXdrObject()
        };
      }
      static fromXdrObject(wire) {
        return new _MuxedContract({
          id: wire.id,
          contractId: ContractId.fromXdrObject(wire.contractId)
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-address.js
var ScAddressBase, ScAddressAccount, ScAddressContract, ScAddressMuxedAccount, ScAddressClaimableBalance, ScAddressLiquidityPool, ScAddressMuxedContract, ScAddress;
var init_sc_address = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-address.js"() {
    init_js_xdr();
    init_xdr_value();
    init_sc_address_type();
    init_public_key();
    init_contract_id();
    init_muxed_ed25519_account();
    init_claimable_balance_id();
    init_pool_id();
    init_muxed_contract();
    ScAddressBase = class _ScAddressBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _ScAddressBase) {
          throw new TypeError(
            "new xdr.ScAddress(...) is not supported: XDR unions are built from per-variant factories. Call xdr.ScAddress.scAddressTypeAccount(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union("ScAddress", {
        switchOn: ScAddressType.schema,
        cases: [
          case_("scAddressTypeAccount", 0, field("accountId", PublicKey.schema)),
          case_("scAddressTypeContract", 1, field("contractId", ContractId.schema)),
          case_(
            "scAddressTypeMuxedAccount",
            2,
            field("muxedAccount", MuxedEd25519Account.schema)
          ),
          case_(
            "scAddressTypeClaimableBalance",
            3,
            field("claimableBalanceId", ClaimableBalanceId.schema)
          ),
          case_(
            "scAddressTypeLiquidityPool",
            4,
            field("liquidityPoolId", PoolId.schema)
          ),
          case_(
            "scAddressTypeMuxedContract",
            5,
            field("muxedContract", MuxedContract.schema)
          )
        ]
      });
      static scAddressTypeAccount(accountId) {
        return new ScAddressAccount(accountId);
      }
      static scAddressTypeContract(contractId) {
        return new ScAddressContract(contractId);
      }
      static scAddressTypeMuxedAccount(muxedAccount) {
        return new ScAddressMuxedAccount(muxedAccount);
      }
      static scAddressTypeClaimableBalance(claimableBalanceId) {
        return new ScAddressClaimableBalance(claimableBalanceId);
      }
      static scAddressTypeLiquidityPool(liquidityPoolId) {
        return new ScAddressLiquidityPool(liquidityPoolId);
      }
      static scAddressTypeMuxedContract(muxedContract) {
        return new ScAddressMuxedContract(muxedContract);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new ScAddressAccount(PublicKey.fromXdrObject(wire.accountId));
          case 1:
            return new ScAddressContract(ContractId.fromXdrObject(wire.contractId));
          case 2:
            return new ScAddressMuxedAccount(
              MuxedEd25519Account.fromXdrObject(wire.muxedAccount)
            );
          case 3:
            return new ScAddressClaimableBalance(
              ClaimableBalanceId.fromXdrObject(wire.claimableBalanceId)
            );
          case 4:
            return new ScAddressLiquidityPool(
              PoolId.fromXdrObject(wire.liquidityPoolId)
            );
          case 5:
            return new ScAddressMuxedContract(
              MuxedContract.fromXdrObject(wire.muxedContract)
            );
        }
        throw new XdrError(
          `ScAddress: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete ScAddress variant.
       * Use this instead of `instanceof ScAddress`: the exported `ScAddress` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `ScAddress.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _ScAddressBase;
      }
    };
    ScAddressAccount = class extends ScAddressBase {
      type = "scAddressTypeAccount";
      accountId;
      constructor(accountId) {
        super();
        this.accountId = accountId;
      }
      get value() {
        return this.accountId;
      }
      toXdrObject() {
        return { type: 0, accountId: this.accountId.toXdrObject() };
      }
    };
    ScAddressContract = class extends ScAddressBase {
      type = "scAddressTypeContract";
      contractId;
      constructor(contractId) {
        super();
        this.contractId = contractId;
      }
      get value() {
        return this.contractId;
      }
      toXdrObject() {
        return { type: 1, contractId: this.contractId.toXdrObject() };
      }
    };
    ScAddressMuxedAccount = class extends ScAddressBase {
      type = "scAddressTypeMuxedAccount";
      muxedAccount;
      constructor(muxedAccount) {
        super();
        this.muxedAccount = muxedAccount;
      }
      get value() {
        return this.muxedAccount;
      }
      toXdrObject() {
        return { type: 2, muxedAccount: this.muxedAccount.toXdrObject() };
      }
    };
    ScAddressClaimableBalance = class extends ScAddressBase {
      type = "scAddressTypeClaimableBalance";
      claimableBalanceId;
      constructor(claimableBalanceId) {
        super();
        this.claimableBalanceId = claimableBalanceId;
      }
      get value() {
        return this.claimableBalanceId;
      }
      toXdrObject() {
        return {
          type: 3,
          claimableBalanceId: this.claimableBalanceId.toXdrObject()
        };
      }
    };
    ScAddressLiquidityPool = class extends ScAddressBase {
      type = "scAddressTypeLiquidityPool";
      liquidityPoolId;
      constructor(liquidityPoolId) {
        super();
        this.liquidityPoolId = liquidityPoolId;
      }
      get value() {
        return this.liquidityPoolId;
      }
      toXdrObject() {
        return { type: 4, liquidityPoolId: this.liquidityPoolId.toXdrObject() };
      }
    };
    ScAddressMuxedContract = class extends ScAddressBase {
      type = "scAddressTypeMuxedContract";
      muxedContract;
      constructor(muxedContract) {
        super();
        this.muxedContract = muxedContract;
      }
      get value() {
        return this.muxedContract;
      }
      toXdrObject() {
        return { type: 5, muxedContract: this.muxedContract.toXdrObject() };
      }
    };
    ScAddress = ScAddressBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable-type.js
var ContractExecutableType;
var init_contract_executable_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable-type.js"() {
    init_js_xdr();
    init_enum_value();
    ContractExecutableType = class _ContractExecutableType extends EnumValue {
      static contractExecutableWasm = new _ContractExecutableType(
        "contractExecutableWasm",
        0
      );
      static contractExecutableStellarAsset = new _ContractExecutableType(
        "contractExecutableStellarAsset",
        1
      );
      static contractExecutableExternalRef = new _ContractExecutableType(
        "contractExecutableExternalRef",
        2
      );
      static schema = withMemberPrefix(
        enumType("ContractExecutableType", {
          contractExecutableWasm: 0,
          contractExecutableStellarAsset: 1,
          contractExecutableExternalRef: 2
        }),
        "contractExecutable"
      );
      static fromValue(value) {
        return enumFromValue(
          "ContractExecutableType",
          _ContractExecutableType.schema,
          _ContractExecutableType,
          value
        );
      }
      static fromName(name) {
        return enumFromName("ContractExecutableType", _ContractExecutableType, name);
      }
      static fromXdrObject(wire) {
        return _ContractExecutableType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable-external-ref.js
var ContractExecutableExternalRef;
var init_contract_executable_external_ref = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable-external-ref.js"() {
    init_js_xdr();
    init_xdr_value();
    init_xdr_string();
    init_sc_address();
    ContractExecutableExternalRef = class _ContractExecutableExternalRef extends XdrValue {
      executableOwner;
      tag;
      static schema = struct(
        "ContractExecutableExternalRef",
        {
          executableOwner: ScAddress.schema,
          tag: xdrString(UNBOUNDED_MAX_LENGTH)
        }
      );
      constructor(input) {
        super();
        this.executableOwner = input.executableOwner;
        this.tag = input.tag instanceof XdrString ? input.tag : new XdrString(input.tag);
      }
      toXdrObject() {
        return {
          executableOwner: this.executableOwner.toXdrObject(),
          tag: this.tag
        };
      }
      static fromXdrObject(wire) {
        return new _ContractExecutableExternalRef({
          executableOwner: ScAddress.fromXdrObject(wire.executableOwner),
          tag: wire.tag
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable.js
var ContractExecutableBase, ContractExecutableWasm, ContractExecutableStellarAsset, ContractExecutableExternalRefArm, ContractExecutable;
var init_contract_executable = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/contract-executable.js"() {
    init_js_xdr();
    init_xdr_value();
    init_contract_executable_type();
    init_hash();
    init_contract_executable_external_ref();
    ContractExecutableBase = class _ContractExecutableBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _ContractExecutableBase) {
          throw new TypeError(
            "new xdr.ContractExecutable(...) is not supported: XDR unions are built from per-variant factories. Call xdr.ContractExecutable.contractExecutableWasm(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union(
        "ContractExecutable",
        {
          switchOn: ContractExecutableType.schema,
          cases: [
            case_("contractExecutableWasm", 0, field("wasmHash", Hash.schema)),
            case_("contractExecutableStellarAsset", 1, void_()),
            case_(
              "contractExecutableExternalRef",
              2,
              field("externalRef", ContractExecutableExternalRef.schema)
            )
          ]
        }
      );
      static contractExecutableWasm(wasmHash) {
        return new ContractExecutableWasm(wasmHash);
      }
      static contractExecutableStellarAsset() {
        return new ContractExecutableStellarAsset();
      }
      static contractExecutableExternalRef(externalRef) {
        return new ContractExecutableExternalRefArm(externalRef);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new ContractExecutableWasm(Hash.fromXdrObject(wire.wasmHash));
          case 1:
            return new ContractExecutableStellarAsset();
          case 2:
            return new ContractExecutableExternalRefArm(
              ContractExecutableExternalRef.fromXdrObject(wire.externalRef)
            );
        }
        throw new XdrError(
          `ContractExecutable: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete ContractExecutable variant.
       * Use this instead of `instanceof ContractExecutable`: the exported `ContractExecutable` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `ContractExecutable.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _ContractExecutableBase;
      }
    };
    ContractExecutableWasm = class extends ContractExecutableBase {
      type = "contractExecutableWasm";
      wasmHash;
      constructor(wasmHash) {
        super();
        this.wasmHash = wasmHash instanceof Hash ? wasmHash : new Hash(wasmHash);
      }
      get value() {
        return this.wasmHash;
      }
      toXdrObject() {
        return { type: 0, wasmHash: this.wasmHash.toXdrObject() };
      }
    };
    ContractExecutableStellarAsset = class extends ContractExecutableBase {
      type = "contractExecutableStellarAsset";
      get value() {
        return null;
      }
      toXdrObject() {
        return { type: 1 };
      }
    };
    ContractExecutableExternalRefArm = class extends ContractExecutableBase {
      type = "contractExecutableExternalRef";
      externalRef;
      constructor(externalRef) {
        super();
        this.externalRef = externalRef;
      }
      get value() {
        return this.externalRef;
      }
      toXdrObject() {
        return { type: 2, externalRef: this.externalRef.toXdrObject() };
      }
    };
    ContractExecutable = ContractExecutableBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-val-type.js
var ScValType;
var init_sc_val_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-val-type.js"() {
    init_js_xdr();
    init_enum_value();
    ScValType = class _ScValType extends EnumValue {
      static scvBool = new _ScValType("scvBool", 0);
      static scvVoid = new _ScValType("scvVoid", 1);
      static scvError = new _ScValType("scvError", 2);
      static scvU32 = new _ScValType("scvU32", 3);
      static scvI32 = new _ScValType("scvI32", 4);
      static scvU64 = new _ScValType("scvU64", 5);
      static scvI64 = new _ScValType("scvI64", 6);
      static scvTimepoint = new _ScValType("scvTimepoint", 7);
      static scvDuration = new _ScValType("scvDuration", 8);
      static scvU128 = new _ScValType("scvU128", 9);
      static scvI128 = new _ScValType("scvI128", 10);
      static scvU256 = new _ScValType("scvU256", 11);
      static scvI256 = new _ScValType("scvI256", 12);
      static scvBytes = new _ScValType("scvBytes", 13);
      static scvString = new _ScValType("scvString", 14);
      static scvSymbol = new _ScValType("scvSymbol", 15);
      static scvVec = new _ScValType("scvVec", 16);
      static scvMap = new _ScValType("scvMap", 17);
      static scvAddress = new _ScValType("scvAddress", 18);
      static scvContractInstance = new _ScValType(
        "scvContractInstance",
        19
      );
      static scvLedgerKeyContractInstance = new _ScValType(
        "scvLedgerKeyContractInstance",
        20
      );
      static scvLedgerKeyNonce = new _ScValType("scvLedgerKeyNonce", 21);
      static scvExecutableTag = new _ScValType("scvExecutableTag", 22);
      static schema = withMemberPrefix(
        enumType("ScValType", {
          scvBool: 0,
          scvVoid: 1,
          scvError: 2,
          scvU32: 3,
          scvI32: 4,
          scvU64: 5,
          scvI64: 6,
          scvTimepoint: 7,
          scvDuration: 8,
          scvU128: 9,
          scvI128: 10,
          scvU256: 11,
          scvI256: 12,
          scvBytes: 13,
          scvString: 14,
          scvSymbol: 15,
          scvVec: 16,
          scvMap: 17,
          scvAddress: 18,
          scvContractInstance: 19,
          scvLedgerKeyContractInstance: 20,
          scvLedgerKeyNonce: 21,
          scvExecutableTag: 22
        }),
        "scv"
      );
      static fromValue(value) {
        return enumFromValue("ScValType", _ScValType.schema, _ScValType, value);
      }
      static fromName(name) {
        return enumFromName("ScValType", _ScValType, name);
      }
      static fromXdrObject(wire) {
        return _ScValType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error-type.js
var ScErrorType;
var init_sc_error_type = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error-type.js"() {
    init_js_xdr();
    init_enum_value();
    ScErrorType = class _ScErrorType extends EnumValue {
      static sceContract = new _ScErrorType("sceContract", 0);
      static sceWasmVm = new _ScErrorType("sceWasmVm", 1);
      static sceContext = new _ScErrorType("sceContext", 2);
      static sceStorage = new _ScErrorType("sceStorage", 3);
      static sceObject = new _ScErrorType("sceObject", 4);
      static sceCrypto = new _ScErrorType("sceCrypto", 5);
      static sceEvents = new _ScErrorType("sceEvents", 6);
      static sceBudget = new _ScErrorType("sceBudget", 7);
      static sceValue = new _ScErrorType("sceValue", 8);
      static sceAuth = new _ScErrorType("sceAuth", 9);
      static schema = withMemberPrefix(
        enumType("ScErrorType", {
          sceContract: 0,
          sceWasmVm: 1,
          sceContext: 2,
          sceStorage: 3,
          sceObject: 4,
          sceCrypto: 5,
          sceEvents: 6,
          sceBudget: 7,
          sceValue: 8,
          sceAuth: 9
        }),
        "sce"
      );
      static fromValue(value) {
        return enumFromValue("ScErrorType", _ScErrorType.schema, _ScErrorType, value);
      }
      static fromName(name) {
        return enumFromName("ScErrorType", _ScErrorType, name);
      }
      static fromXdrObject(wire) {
        return _ScErrorType.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error-code.js
var ScErrorCode;
var init_sc_error_code = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error-code.js"() {
    init_js_xdr();
    init_enum_value();
    ScErrorCode = class _ScErrorCode extends EnumValue {
      static scecArithDomain = new _ScErrorCode("scecArithDomain", 0);
      static scecIndexBounds = new _ScErrorCode("scecIndexBounds", 1);
      static scecInvalidInput = new _ScErrorCode("scecInvalidInput", 2);
      static scecMissingValue = new _ScErrorCode("scecMissingValue", 3);
      static scecExistingValue = new _ScErrorCode("scecExistingValue", 4);
      static scecExceededLimit = new _ScErrorCode("scecExceededLimit", 5);
      static scecInvalidAction = new _ScErrorCode("scecInvalidAction", 6);
      static scecInternalError = new _ScErrorCode("scecInternalError", 7);
      static scecUnexpectedType = new _ScErrorCode("scecUnexpectedType", 8);
      static scecUnexpectedSize = new _ScErrorCode("scecUnexpectedSize", 9);
      static schema = withMemberPrefix(
        enumType("ScErrorCode", {
          scecArithDomain: 0,
          scecIndexBounds: 1,
          scecInvalidInput: 2,
          scecMissingValue: 3,
          scecExistingValue: 4,
          scecExceededLimit: 5,
          scecInvalidAction: 6,
          scecInternalError: 7,
          scecUnexpectedType: 8,
          scecUnexpectedSize: 9
        }),
        "scec"
      );
      static fromValue(value) {
        return enumFromValue("ScErrorCode", _ScErrorCode.schema, _ScErrorCode, value);
      }
      static fromName(name) {
        return enumFromName("ScErrorCode", _ScErrorCode, name);
      }
      static fromXdrObject(wire) {
        return _ScErrorCode.fromValue(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error.js
var ScErrorBase, ScErrorContract, ScErrorWasmVm, ScErrorContext, ScErrorStorage, ScErrorObject, ScErrorCrypto, ScErrorEvents, ScErrorBudget, ScErrorValue, ScErrorAuth, ScError;
var init_sc_error = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-error.js"() {
    init_js_xdr();
    init_xdr_value();
    init_sc_error_type();
    init_sc_error_code();
    ScErrorBase = class _ScErrorBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _ScErrorBase) {
          throw new TypeError(
            "new xdr.ScError(...) is not supported: XDR unions are built from per-variant factories. Call xdr.ScError.sceContract(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union("ScError", {
        switchOn: ScErrorType.schema,
        cases: [
          case_("sceContract", 0, field("contractCode", uint32())),
          case_("sceWasmVm", 1, field("code", ScErrorCode.schema)),
          case_("sceContext", 2, field("code", ScErrorCode.schema)),
          case_("sceStorage", 3, field("code", ScErrorCode.schema)),
          case_("sceObject", 4, field("code", ScErrorCode.schema)),
          case_("sceCrypto", 5, field("code", ScErrorCode.schema)),
          case_("sceEvents", 6, field("code", ScErrorCode.schema)),
          case_("sceBudget", 7, field("code", ScErrorCode.schema)),
          case_("sceValue", 8, field("code", ScErrorCode.schema)),
          case_("sceAuth", 9, field("code", ScErrorCode.schema))
        ]
      });
      static sceContract(contractCode) {
        return new ScErrorContract(contractCode);
      }
      static sceWasmVm(code) {
        return new ScErrorWasmVm(code);
      }
      static sceContext(code) {
        return new ScErrorContext(code);
      }
      static sceStorage(code) {
        return new ScErrorStorage(code);
      }
      static sceObject(code) {
        return new ScErrorObject(code);
      }
      static sceCrypto(code) {
        return new ScErrorCrypto(code);
      }
      static sceEvents(code) {
        return new ScErrorEvents(code);
      }
      static sceBudget(code) {
        return new ScErrorBudget(code);
      }
      static sceValue(code) {
        return new ScErrorValue(code);
      }
      static sceAuth(code) {
        return new ScErrorAuth(code);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new ScErrorContract(wire.contractCode);
          case 1:
            return new ScErrorWasmVm(ScErrorCode.fromXdrObject(wire.code));
          case 2:
            return new ScErrorContext(ScErrorCode.fromXdrObject(wire.code));
          case 3:
            return new ScErrorStorage(ScErrorCode.fromXdrObject(wire.code));
          case 4:
            return new ScErrorObject(ScErrorCode.fromXdrObject(wire.code));
          case 5:
            return new ScErrorCrypto(ScErrorCode.fromXdrObject(wire.code));
          case 6:
            return new ScErrorEvents(ScErrorCode.fromXdrObject(wire.code));
          case 7:
            return new ScErrorBudget(ScErrorCode.fromXdrObject(wire.code));
          case 8:
            return new ScErrorValue(ScErrorCode.fromXdrObject(wire.code));
          case 9:
            return new ScErrorAuth(ScErrorCode.fromXdrObject(wire.code));
        }
        throw new XdrError(
          `ScError: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete ScError variant.
       * Use this instead of `instanceof ScError`: the exported `ScError` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `ScError.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _ScErrorBase;
      }
    };
    ScErrorContract = class extends ScErrorBase {
      type = "sceContract";
      contractCode;
      constructor(contractCode) {
        super();
        this.contractCode = contractCode;
      }
      get value() {
        return this.contractCode;
      }
      toXdrObject() {
        return { type: 0, contractCode: this.contractCode };
      }
    };
    ScErrorWasmVm = class extends ScErrorBase {
      type = "sceWasmVm";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 1, code: this.code.toXdrObject() };
      }
    };
    ScErrorContext = class extends ScErrorBase {
      type = "sceContext";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 2, code: this.code.toXdrObject() };
      }
    };
    ScErrorStorage = class extends ScErrorBase {
      type = "sceStorage";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 3, code: this.code.toXdrObject() };
      }
    };
    ScErrorObject = class extends ScErrorBase {
      type = "sceObject";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 4, code: this.code.toXdrObject() };
      }
    };
    ScErrorCrypto = class extends ScErrorBase {
      type = "sceCrypto";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 5, code: this.code.toXdrObject() };
      }
    };
    ScErrorEvents = class extends ScErrorBase {
      type = "sceEvents";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 6, code: this.code.toXdrObject() };
      }
    };
    ScErrorBudget = class extends ScErrorBase {
      type = "sceBudget";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 7, code: this.code.toXdrObject() };
      }
    };
    ScErrorValue = class extends ScErrorBase {
      type = "sceValue";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 8, code: this.code.toXdrObject() };
      }
    };
    ScErrorAuth = class extends ScErrorBase {
      type = "sceAuth";
      code;
      constructor(code) {
        super();
        this.code = code;
      }
      get value() {
        return this.code;
      }
      toXdrObject() {
        return { type: 9, code: this.code.toXdrObject() };
      }
    };
    ScError = ScErrorBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint128-parts.js
var Uint128Parts;
var init_uint128_parts = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint128-parts.js"() {
    init_js_xdr();
    init_xdr_value();
    Uint128Parts = class _Uint128Parts extends XdrValue {
      hi;
      lo;
      static schema = struct("Uint128Parts", {
        hi: uint64(),
        lo: uint64()
      });
      constructor(input) {
        super();
        this.hi = input.hi;
        this.lo = input.lo;
      }
      toXdrObject() {
        return {
          hi: this.hi,
          lo: this.lo
        };
      }
      static fromXdrObject(wire) {
        return new _Uint128Parts({
          hi: wire.hi,
          lo: wire.lo
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/int128-parts.js
var Int128Parts;
var init_int128_parts = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/int128-parts.js"() {
    init_js_xdr();
    init_xdr_value();
    Int128Parts = class _Int128Parts extends XdrValue {
      hi;
      lo;
      static schema = struct("Int128Parts", {
        hi: int64(),
        lo: uint64()
      });
      constructor(input) {
        super();
        this.hi = input.hi;
        this.lo = input.lo;
      }
      toXdrObject() {
        return {
          hi: this.hi,
          lo: this.lo
        };
      }
      static fromXdrObject(wire) {
        return new _Int128Parts({
          hi: wire.hi,
          lo: wire.lo
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint256-parts.js
var Uint256Parts;
var init_uint256_parts = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/uint256-parts.js"() {
    init_js_xdr();
    init_xdr_value();
    Uint256Parts = class _Uint256Parts extends XdrValue {
      hiHi;
      hiLo;
      loHi;
      loLo;
      static schema = struct("Uint256Parts", {
        hiHi: uint64(),
        hiLo: uint64(),
        loHi: uint64(),
        loLo: uint64()
      });
      constructor(input) {
        super();
        this.hiHi = input.hiHi;
        this.hiLo = input.hiLo;
        this.loHi = input.loHi;
        this.loLo = input.loLo;
      }
      toXdrObject() {
        return {
          hiHi: this.hiHi,
          hiLo: this.hiLo,
          loHi: this.loHi,
          loLo: this.loLo
        };
      }
      static fromXdrObject(wire) {
        return new _Uint256Parts({
          hiHi: wire.hiHi,
          hiLo: wire.hiLo,
          loHi: wire.loHi,
          loLo: wire.loLo
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/int256-parts.js
var Int256Parts;
var init_int256_parts = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/int256-parts.js"() {
    init_js_xdr();
    init_xdr_value();
    Int256Parts = class _Int256Parts extends XdrValue {
      hiHi;
      hiLo;
      loHi;
      loLo;
      static schema = struct("Int256Parts", {
        hiHi: int64(),
        hiLo: uint64(),
        loHi: uint64(),
        loLo: uint64()
      });
      constructor(input) {
        super();
        this.hiHi = input.hiHi;
        this.hiLo = input.hiLo;
        this.loHi = input.loHi;
        this.loLo = input.loLo;
      }
      toXdrObject() {
        return {
          hiHi: this.hiHi,
          hiLo: this.hiLo,
          loHi: this.loHi,
          loLo: this.loLo
        };
      }
      static fromXdrObject(wire) {
        return new _Int256Parts({
          hiHi: wire.hiHi,
          hiLo: wire.hiLo,
          loHi: wire.loHi,
          loLo: wire.loLo
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-bytes.js
var ScBytes;
var init_sc_bytes = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-bytes.js"() {
    init_js_xdr();
    init_bytes_value();
    ScBytes = class _ScBytes extends BytesValue {
      static encoding = "hex";
      static schema = varOpaque(UNBOUNDED_MAX_LENGTH, "ScBytes");
      static fromXdrObject(wire) {
        return new _ScBytes(wire);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-nonce-key.js
var ScNonceKey;
var init_sc_nonce_key = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-nonce-key.js"() {
    init_js_xdr();
    init_xdr_value();
    ScNonceKey = class _ScNonceKey extends XdrValue {
      nonce;
      static schema = struct("ScNonceKey", {
        nonce: int64()
      });
      constructor(input) {
        super();
        this.nonce = input.nonce;
      }
      toXdrObject() {
        return {
          nonce: this.nonce
        };
      }
      static fromXdrObject(wire) {
        return new _ScNonceKey({
          nonce: wire.nonce
        });
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-val.js
var ScContractInstance, ScMapEntry, ScValBase, ScValBool, ScValVoid, ScValError, ScValU32, ScValI32, ScValU64, ScValI64, ScValTimepoint, ScValDuration, ScValU128, ScValI128, ScValU256, ScValI256, ScValBytes, ScValString, ScValSymbol, ScValVec, ScValMap, ScValAddress, ScValContractInstance, ScValLedgerKeyContractInstance, ScValLedgerKeyNonce, ScValExecutableTag, ScVal;
var init_sc_val = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/generated/sc-val.js"() {
    init_js_xdr();
    init_xdr_value();
    init_xdr_string();
    init_contract_executable();
    init_sc_val_type();
    init_sc_error();
    init_uint128_parts();
    init_int128_parts();
    init_uint256_parts();
    init_int256_parts();
    init_sc_bytes();
    init_sc_address();
    init_sc_nonce_key();
    ScContractInstance = class _ScContractInstance extends XdrValue {
      executable;
      storage;
      static schema = struct(
        "ScContractInstance",
        {
          executable: ContractExecutable.schema,
          storage: option(
            array(
              lazy(() => ScMapEntry.schema),
              UNBOUNDED_MAX_LENGTH
            )
          )
        }
      );
      constructor(input) {
        super();
        this.executable = input.executable;
        this.storage = input.storage;
      }
      toXdrObject() {
        return {
          executable: this.executable.toXdrObject(),
          storage: this.storage === null ? null : this.storage.map((v) => v.toXdrObject())
        };
      }
      static fromXdrObject(wire) {
        return new _ScContractInstance({
          executable: ContractExecutable.fromXdrObject(wire.executable),
          storage: wire.storage === null ? null : wire.storage.map((w) => ScMapEntry.fromXdrObject(w))
        });
      }
    };
    ScMapEntry = class _ScMapEntry extends XdrValue {
      key;
      val;
      static schema = struct("ScMapEntry", {
        key: lazy(() => ScVal.schema),
        val: lazy(() => ScVal.schema)
      });
      constructor(input) {
        super();
        this.key = input.key;
        this.val = input.val;
      }
      toXdrObject() {
        return {
          key: this.key.toXdrObject(),
          val: this.val.toXdrObject()
        };
      }
      static fromXdrObject(wire) {
        return new _ScMapEntry({
          key: ScVal.fromXdrObject(wire.key),
          val: ScVal.fromXdrObject(wire.val)
        });
      }
    };
    ScValBase = class _ScValBase extends XdrValue {
      constructor() {
        super();
        if (new.target === _ScValBase) {
          throw new TypeError(
            "new xdr.ScVal(...) is not supported: XDR unions are built from per-variant factories. Call xdr.ScVal.scvBool(...) (or another arm factory) instead."
          );
        }
      }
      static schema = union("ScVal", {
        switchOn: ScValType.schema,
        cases: [
          case_("scvBool", 0, field("b", bool())),
          case_("scvVoid", 1, void_()),
          case_("scvError", 2, field("error", ScError.schema)),
          case_("scvU32", 3, field("u32", uint32())),
          case_("scvI32", 4, field("i32", int32())),
          case_("scvU64", 5, field("u64", uint64())),
          case_("scvI64", 6, field("i64", int64())),
          case_("scvTimepoint", 7, field("timepoint", uint64())),
          case_("scvDuration", 8, field("duration", uint64())),
          case_("scvU128", 9, field("u128", Uint128Parts.schema)),
          case_("scvI128", 10, field("i128", Int128Parts.schema)),
          case_("scvU256", 11, field("u256", Uint256Parts.schema)),
          case_("scvI256", 12, field("i256", Int256Parts.schema)),
          case_("scvBytes", 13, field("bytes", ScBytes.schema)),
          case_("scvString", 14, field("str", xdrString(UNBOUNDED_MAX_LENGTH))),
          case_("scvSymbol", 15, field("sym", xdrString(32))),
          case_(
            "scvVec",
            16,
            field(
              "vec",
              option(
                array(
                  lazy(() => ScVal.schema),
                  UNBOUNDED_MAX_LENGTH
                )
              )
            )
          ),
          case_(
            "scvMap",
            17,
            field(
              "map",
              option(
                array(
                  lazy(() => ScMapEntry.schema),
                  UNBOUNDED_MAX_LENGTH
                )
              )
            )
          ),
          case_("scvAddress", 18, field("address", ScAddress.schema)),
          case_(
            "scvContractInstance",
            19,
            field(
              "instance",
              lazy(() => ScContractInstance.schema)
            )
          ),
          case_("scvLedgerKeyContractInstance", 20, void_()),
          case_("scvLedgerKeyNonce", 21, field("nonceKey", ScNonceKey.schema)),
          case_(
            "scvExecutableTag",
            22,
            field("executableTag", xdrString(UNBOUNDED_MAX_LENGTH))
          )
        ]
      });
      static scvBool(b) {
        return new ScValBool(b);
      }
      static scvVoid() {
        return new ScValVoid();
      }
      static scvError(error) {
        return new ScValError(error);
      }
      static scvU32(u32) {
        return new ScValU32(u32);
      }
      static scvI32(i32) {
        return new ScValI32(i32);
      }
      static scvU64(u64) {
        return new ScValU64(u64);
      }
      static scvI64(i64) {
        return new ScValI64(i64);
      }
      static scvTimepoint(timepoint) {
        return new ScValTimepoint(timepoint);
      }
      static scvDuration(duration) {
        return new ScValDuration(duration);
      }
      static scvU128(u128) {
        return new ScValU128(u128);
      }
      static scvI128(i128) {
        return new ScValI128(i128);
      }
      static scvU256(u256) {
        return new ScValU256(u256);
      }
      static scvI256(i256) {
        return new ScValI256(i256);
      }
      static scvBytes(bytes) {
        return new ScValBytes(bytes);
      }
      static scvString(str) {
        return new ScValString(str);
      }
      static scvSymbol(sym) {
        return new ScValSymbol(sym);
      }
      static scvVec(vec) {
        return new ScValVec(vec);
      }
      static scvMap(map) {
        return new ScValMap(map);
      }
      static scvAddress(address) {
        return new ScValAddress(address);
      }
      static scvContractInstance(instance) {
        return new ScValContractInstance(instance);
      }
      static scvLedgerKeyContractInstance() {
        return new ScValLedgerKeyContractInstance();
      }
      static scvLedgerKeyNonce(nonceKey) {
        return new ScValLedgerKeyNonce(nonceKey);
      }
      static scvExecutableTag(executableTag) {
        return new ScValExecutableTag(executableTag);
      }
      static fromXdrObject(wire) {
        switch (wire.type) {
          case 0:
            return new ScValBool(wire.b);
          case 1:
            return new ScValVoid();
          case 2:
            return new ScValError(ScError.fromXdrObject(wire.error));
          case 3:
            return new ScValU32(wire.u32);
          case 4:
            return new ScValI32(wire.i32);
          case 5:
            return new ScValU64(wire.u64);
          case 6:
            return new ScValI64(wire.i64);
          case 7:
            return new ScValTimepoint(wire.timepoint);
          case 8:
            return new ScValDuration(wire.duration);
          case 9:
            return new ScValU128(Uint128Parts.fromXdrObject(wire.u128));
          case 10:
            return new ScValI128(Int128Parts.fromXdrObject(wire.i128));
          case 11:
            return new ScValU256(Uint256Parts.fromXdrObject(wire.u256));
          case 12:
            return new ScValI256(Int256Parts.fromXdrObject(wire.i256));
          case 13:
            return new ScValBytes(ScBytes.fromXdrObject(wire.bytes));
          case 14:
            return new ScValString(wire.str);
          case 15:
            return new ScValSymbol(wire.sym);
          case 16:
            return new ScValVec(
              wire.vec === null ? null : wire.vec.map((w) => ScVal.fromXdrObject(w))
            );
          case 17:
            return new ScValMap(
              wire.map === null ? null : wire.map.map((w) => ScMapEntry.fromXdrObject(w))
            );
          case 18:
            return new ScValAddress(ScAddress.fromXdrObject(wire.address));
          case 19:
            return new ScValContractInstance(
              ScContractInstance.fromXdrObject(wire.instance)
            );
          case 20:
            return new ScValLedgerKeyContractInstance();
          case 21:
            return new ScValLedgerKeyNonce(ScNonceKey.fromXdrObject(wire.nonceKey));
          case 22:
            return new ScValExecutableTag(wire.executableTag);
        }
        throw new XdrError(
          `ScVal: unknown type ${wire.type}`
        );
      }
      /**
       * Type guard narrowing an unknown value to a concrete ScVal variant.
       * Use this instead of `instanceof ScVal`: the exported `ScVal` value
       * is the abstract base, so `instanceof` narrows to the base (not the
       * variant union) and forces a cast. `ScVal.is(x)` narrows to the union.
       */
      static is(value) {
        return value instanceof _ScValBase;
      }
    };
    ScValBool = class extends ScValBase {
      type = "scvBool";
      b;
      constructor(b) {
        super();
        this.b = b;
      }
      get value() {
        return this.b;
      }
      toXdrObject() {
        return { type: 0, b: this.b };
      }
    };
    ScValVoid = class extends ScValBase {
      type = "scvVoid";
      get value() {
        return null;
      }
      toXdrObject() {
        return { type: 1 };
      }
    };
    ScValError = class extends ScValBase {
      type = "scvError";
      error;
      constructor(error) {
        super();
        this.error = error;
      }
      get value() {
        return this.error;
      }
      toXdrObject() {
        return { type: 2, error: this.error.toXdrObject() };
      }
    };
    ScValU32 = class extends ScValBase {
      type = "scvU32";
      u32;
      constructor(u32) {
        super();
        this.u32 = u32;
      }
      get value() {
        return this.u32;
      }
      toXdrObject() {
        return { type: 3, u32: this.u32 };
      }
    };
    ScValI32 = class extends ScValBase {
      type = "scvI32";
      i32;
      constructor(i32) {
        super();
        this.i32 = i32;
      }
      get value() {
        return this.i32;
      }
      toXdrObject() {
        return { type: 4, i32: this.i32 };
      }
    };
    ScValU64 = class extends ScValBase {
      type = "scvU64";
      u64;
      constructor(u64) {
        super();
        this.u64 = u64;
      }
      get value() {
        return this.u64;
      }
      toXdrObject() {
        return { type: 5, u64: this.u64 };
      }
    };
    ScValI64 = class extends ScValBase {
      type = "scvI64";
      i64;
      constructor(i64) {
        super();
        this.i64 = i64;
      }
      get value() {
        return this.i64;
      }
      toXdrObject() {
        return { type: 6, i64: this.i64 };
      }
    };
    ScValTimepoint = class extends ScValBase {
      type = "scvTimepoint";
      timepoint;
      constructor(timepoint) {
        super();
        this.timepoint = timepoint;
      }
      get value() {
        return this.timepoint;
      }
      toXdrObject() {
        return { type: 7, timepoint: this.timepoint };
      }
    };
    ScValDuration = class extends ScValBase {
      type = "scvDuration";
      duration;
      constructor(duration) {
        super();
        this.duration = duration;
      }
      get value() {
        return this.duration;
      }
      toXdrObject() {
        return { type: 8, duration: this.duration };
      }
    };
    ScValU128 = class extends ScValBase {
      type = "scvU128";
      u128;
      constructor(u128) {
        super();
        this.u128 = u128;
      }
      get value() {
        return this.u128;
      }
      toXdrObject() {
        return { type: 9, u128: this.u128.toXdrObject() };
      }
    };
    ScValI128 = class extends ScValBase {
      type = "scvI128";
      i128;
      constructor(i128) {
        super();
        this.i128 = i128;
      }
      get value() {
        return this.i128;
      }
      toXdrObject() {
        return { type: 10, i128: this.i128.toXdrObject() };
      }
    };
    ScValU256 = class extends ScValBase {
      type = "scvU256";
      u256;
      constructor(u256) {
        super();
        this.u256 = u256;
      }
      get value() {
        return this.u256;
      }
      toXdrObject() {
        return { type: 11, u256: this.u256.toXdrObject() };
      }
    };
    ScValI256 = class extends ScValBase {
      type = "scvI256";
      i256;
      constructor(i256) {
        super();
        this.i256 = i256;
      }
      get value() {
        return this.i256;
      }
      toXdrObject() {
        return { type: 12, i256: this.i256.toXdrObject() };
      }
    };
    ScValBytes = class extends ScValBase {
      type = "scvBytes";
      bytes;
      constructor(bytes) {
        super();
        this.bytes = bytes instanceof ScBytes ? bytes : new ScBytes(bytes);
      }
      get value() {
        return this.bytes;
      }
      toXdrObject() {
        return { type: 13, bytes: this.bytes.toXdrObject() };
      }
    };
    ScValString = class extends ScValBase {
      type = "scvString";
      str;
      constructor(str) {
        super();
        this.str = str instanceof XdrString ? str : new XdrString(str);
      }
      /**
       * Decodes `str` leniently: invalid bytes become U+FFFD, so a
       * value rebuilt from this string can differ on the wire. Use
       * `str` to keep the bytes.
       */
      get value() {
        return this.str.toString();
      }
      toXdrObject() {
        return { type: 14, str: this.str };
      }
    };
    ScValSymbol = class extends ScValBase {
      type = "scvSymbol";
      sym;
      constructor(sym) {
        super();
        this.sym = sym instanceof XdrString ? sym : new XdrString(sym);
      }
      /**
       * Decodes `sym` leniently: invalid bytes become U+FFFD, so a
       * value rebuilt from this string can differ on the wire. Use
       * `sym` to keep the bytes.
       */
      get value() {
        return this.sym.toString();
      }
      toXdrObject() {
        return { type: 15, sym: this.sym };
      }
    };
    ScValVec = class extends ScValBase {
      type = "scvVec";
      vec;
      constructor(vec) {
        super();
        this.vec = vec;
      }
      get value() {
        return this.vec;
      }
      toXdrObject() {
        return {
          type: 16,
          vec: this.vec === null ? null : this.vec.map((v) => v.toXdrObject())
        };
      }
    };
    ScValMap = class extends ScValBase {
      type = "scvMap";
      map;
      constructor(map) {
        super();
        this.map = map;
      }
      get value() {
        return this.map;
      }
      toXdrObject() {
        return {
          type: 17,
          map: this.map === null ? null : this.map.map((v) => v.toXdrObject())
        };
      }
    };
    ScValAddress = class extends ScValBase {
      type = "scvAddress";
      address;
      constructor(address) {
        super();
        this.address = address;
      }
      get value() {
        return this.address;
      }
      toXdrObject() {
        return { type: 18, address: this.address.toXdrObject() };
      }
    };
    ScValContractInstance = class extends ScValBase {
      type = "scvContractInstance";
      instance;
      constructor(instance) {
        super();
        this.instance = instance;
      }
      get value() {
        return this.instance;
      }
      toXdrObject() {
        return { type: 19, instance: this.instance.toXdrObject() };
      }
    };
    ScValLedgerKeyContractInstance = class extends ScValBase {
      type = "scvLedgerKeyContractInstance";
      get value() {
        return null;
      }
      toXdrObject() {
        return { type: 20 };
      }
    };
    ScValLedgerKeyNonce = class extends ScValBase {
      type = "scvLedgerKeyNonce";
      nonceKey;
      constructor(nonceKey) {
        super();
        this.nonceKey = nonceKey;
      }
      get value() {
        return this.nonceKey;
      }
      toXdrObject() {
        return { type: 21, nonceKey: this.nonceKey.toXdrObject() };
      }
    };
    ScValExecutableTag = class extends ScValBase {
      type = "scvExecutableTag";
      executableTag;
      constructor(executableTag) {
        super();
        this.executableTag = executableTag instanceof XdrString ? executableTag : new XdrString(executableTag);
      }
      /**
       * Decodes `executableTag` leniently: invalid bytes become U+FFFD, so a
       * value rebuilt from this string can differ on the wire. Use
       * `executableTag` to keep the bytes.
       */
      get value() {
        return this.executableTag.toString();
      }
      toXdrObject() {
        return { type: 22, executableTag: this.executableTag };
      }
    };
    ScVal = ScValBase;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/xdr/index.js
function makeBigIntShim(signed, bits) {
  const [min, max] = intRange(signed, bits);
  const name = signed ? `Int${bits}` : `Uint${bits}`;
  function Shim(v) {
    let value;
    if (Array.isArray(v) && v.length === 2) {
      const lo = BigInt.asUintN(32, BigInt(v[0]));
      const hi = BigInt(v[1]);
      const combined = hi << 32n | lo;
      value = signed ? BigInt.asIntN(64, combined) : BigInt.asUintN(64, combined);
    } else {
      value = typeof v === "bigint" ? v : BigInt(v);
    }
    assertBigIntFits(value, signed, bits, name);
    return value;
  }
  Shim.fromXdr = (input, format = "raw") => {
    const bytes = decodeBytes(input, format);
    if (bytes.length !== 8) {
      throw new XdrError(
        `${name}.fromXdr: expected exactly 8 bytes, got ${bytes.length}`
      );
    }
    let value = 0n;
    for (const byte of bytes) {
      value = (value << 8n) + BigInt(byte);
    }
    return signed ? BigInt.asIntN(bits, value) : BigInt.asUintN(bits, value);
  };
  Shim.fromString = (s) => {
    const value = BigInt(s);
    assertBigIntFits(value, signed, bits, name);
    return value;
  };
  Shim.MAX_VALUE = max;
  Shim.MIN_VALUE = min;
  Object.defineProperty(Shim, "name", { value: name });
  return new Proxy(Shim, {
    construct(_target, args) {
      Shim(args[0]);
      throw new TypeError(
        `new xdr.${name}(...) is not supported: XDR ${name.toLowerCase()} values are native bigints. Call xdr.${name}(value) (no \`new\`) or pass a bigint literal instead.`
      );
    }
  });
}
function makeIntShim(signed, bits) {
  const max = signed ? 2 ** (bits - 1) - 1 : 2 ** bits - 1;
  const min = signed ? -2147483648 : 0;
  const name = signed ? `Int${bits}` : `Uint${bits}`;
  function Shim(v) {
    const value = typeof v === "number" ? v : Number(v);
    assertIntFits(value, signed, bits, name);
    return value;
  }
  Shim.fromXdr = (input, format = "raw") => {
    const bytes = decodeBytes(input, format);
    if (bytes.length !== 4) {
      throw new XdrError(
        `${name}.fromXdr: expected exactly 4 bytes, got ${bytes.length}`
      );
    }
    const value = bytes[0] << 24 | bytes[1] << 16 | bytes[2] << 8 | bytes[3];
    return signed ? value : value >>> 0;
  };
  Shim.fromString = (s) => {
    const value = Number(s);
    assertIntFits(value, signed, bits, name);
    return value;
  };
  Shim.MAX_VALUE = max;
  Shim.MIN_VALUE = min;
  Object.defineProperty(Shim, "name", { value: name });
  return new Proxy(Shim, {
    construct(_target, args) {
      Shim(args[0]);
      throw new TypeError(
        `new xdr.${name}(...) is not supported: XDR ${name.toLowerCase()} values are native numbers. Call xdr.${name}(value) (no \`new\`) or pass a number literal instead.`
      );
    }
  });
}
var Int64, Uint64, Int32, Uint32;
var init_xdr = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/xdr/index.js"() {
    init_js_xdr();
    init_bigint_parts();
    init_xdr_value();
    Int64 = makeBigIntShim(true, 64);
    Uint64 = makeBigIntShim(false, 64);
    Int32 = makeIntShim(true, 32);
    Uint32 = makeIntShim(false, 32);
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/util/decode_encode_muxed_account.js
function canonicalUint64Id(id) {
  return parseUint64Id(id).toString();
}
function parseUint64Id(id) {
  if (typeof id !== "string") {
    throw new Error("id should be a string representing a number (uint64)");
  }
  if (id.length > 22) {
    throw new Error("id must have at most 22 digits");
  }
  if (!/^\d+$/.test(id)) {
    throw new Error(`id is not a valid uint64 string: ${id}`);
  }
  const value = BigInt(id);
  if (value > MAX_UINT64) {
    throw new Error(
      `id value out of range for uint64 [0, ${MAX_UINT64}]: ${id}`
    );
  }
  return value;
}
function decodeAddressToMuxedAccount(address) {
  if (StrKey.isValidMed25519PublicKey(address)) {
    return _decodeAddressFullyToMuxedAccount(address);
  }
  return MuxedAccount.keyTypeEd25519(StrKey.decodeEd25519PublicKey(address));
}
function encodeMuxedAccountToAddress(muxedAccount) {
  if (muxedAccount.type === "keyTypeMuxedEd25519") {
    return _encodeMuxedAccountFullyToAddress(muxedAccount);
  }
  return StrKey.encodeEd25519PublicKey(muxedAccount.value.toBytes());
}
function encodeMuxedAccount(address, id) {
  if (!StrKey.isValidEd25519PublicKey(address)) {
    throw new Error("address should be a Stellar account ID (G...)");
  }
  return MuxedAccount.keyTypeMuxedEd25519(
    new MuxedAccountMed25519({
      id: Uint64.fromString(canonicalUint64Id(id)),
      ed25519: StrKey.decodeEd25519PublicKey(address)
    })
  );
}
function extractBaseAddress(address) {
  if (StrKey.isValidEd25519PublicKey(address) || StrKey.isValidContract(address)) {
    return address;
  }
  if (StrKey.isValidMuxedContract(address)) {
    return StrKey.encodeContract(
      StrKey.decodeMuxedContract(address).subarray(0, 32)
    );
  }
  if (!StrKey.isValidMed25519PublicKey(address)) {
    throw new TypeError(
      `expected an account or contract address (G..., M..., C... or W...), got ${address}`
    );
  }
  const muxedAccount = decodeAddressToMuxedAccount(address);
  if (muxedAccount.type !== "keyTypeMuxedEd25519") {
    throw new TypeError(`expected muxed account (M...), got ${address}`);
  }
  return StrKey.encodeEd25519PublicKey(muxedAccount.value.ed25519.toBytes());
}
function _decodeAddressFullyToMuxedAccount(address) {
  const rawBytes = StrKey.decodeMed25519PublicKey(address);
  return MuxedAccount.keyTypeMuxedEd25519(
    new MuxedAccountMed25519({
      id: Uint64.fromXdr(rawBytes.subarray(-8)),
      ed25519: rawBytes.subarray(0, -8)
    })
  );
}
function _encodeMuxedAccountFullyToAddress(muxedAccount) {
  if (muxedAccount.type === "keyTypeEd25519") {
    return encodeMuxedAccountToAddress(muxedAccount);
  }
  const muxed = muxedAccount.value;
  return StrKey.encodeMed25519PublicKey(
    concatUint8Arrays([
      muxed.ed25519.toBytes(),
      MuxedAccountMed25519.schema.encode(muxed.toXdrObject()).subarray(0, 8)
    ])
  );
}
var MAX_UINT64;
var init_decode_encode_muxed_account = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/util/decode_encode_muxed_account.js"() {
    init_uint8array_extras();
    init_xdr();
    init_strkey();
    init_muxed_account();
    init_muxed_account_med25519();
    MAX_UINT64 = BigInt("18446744073709551615");
  }
});

// node_modules/bignumber.js/dist/bignumber.mjs
function clone(configObject) {
  var div, convertBase, basePrefix = /^(-?)0([xbo])(?=[^.])/i, isInfinityOrNaN = /^-?(Infinity|NaN)$/, whitespaceOrPlus = /^\s*\+(?!-)|^\s+|\s+$/g, P = BigNumber3.prototype = { constructor: BigNumber3, toString: null, valueOf: null }, ONE = new BigNumber3(1), DECIMAL_PLACES = 20, ROUNDING_MODE = 4, TO_EXP_NEG = -7, TO_EXP_POS = 21, MIN_EXP = -1e7, MAX_EXP = 1e7, CRYPTO = false, STRICT = true, MODULO_MODE = 1, POW_PRECISION = 0, FORMAT = {
    prefix: "",
    negativeSign: "-",
    positiveSign: "",
    groupSeparator: ",",
    groupSize: 3,
    secondaryGroupSize: 0,
    decimalSeparator: ".",
    fractionGroupSeparator: "",
    fractionGroupSize: 0,
    suffix: ""
  }, ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
  function BigNumber3(v, b) {
    var e, i, str, t, x = this;
    if (!(x instanceof BigNumber3)) return new BigNumber3(v, b);
    t = typeof v;
    if (b == null) {
      if (v instanceof BigNumber3 || t == "object" && BigNumber3.isBigNumber(v)) {
        x.s = v.s;
        if (!v.c || v.e > MAX_EXP) {
          x.c = x.e = null;
        } else if (v.e < MIN_EXP) {
          x.c = [x.e = 0];
        } else {
          x.e = v.e;
          x.c = v.c.slice();
        }
        return;
      }
      if (t == "number") {
        if (v * 0 != 0) {
          x.s = isNaN(v) ? null : v < 0 ? -1 : 1;
          x.c = x.e = null;
          return;
        }
        x.s = 1 / v < 0 ? (v = -v, -1) : 1;
        if (v === ~~v) {
          for (e = 0, i = v; i >= 10; i /= 10, e++) ;
          if (e > MAX_EXP) {
            x.c = x.e = null;
          } else {
            x.e = e;
            x.c = [v];
          }
          return;
        }
        return parseValidString(x, String(v));
      }
      if (t == "bigint") {
        x.s = v < 0 ? (v = -v, -1) : 1;
        return parseValidString(x, String(v));
      }
      if (t == "string") {
        str = v;
      } else {
        if (STRICT) {
          throw Error(bignumberError + "BigNumber, string, number, or BigInt expected: " + v);
        }
        str = String(v);
      }
      if (isNumeric.test(str)) {
        x.s = str.charCodeAt(0) == 45 ? (str = str.slice(1), -1) : 1;
        return parseValidString(x, str);
      }
      str = str.replace(whitespaceOrPlus, "");
      if (isInfinityOrNaN.test(str)) {
        x.s = isNaN(str) ? null : str < 0 ? -1 : 1;
        x.c = x.e = null;
        return;
      }
      str = str.replace(basePrefix, function(m, p1, p2) {
        b = (p2 = p2.toLowerCase()) == "x" ? 16 : p2 == "b" ? 2 : 8;
        return p1;
      });
      if (b) {
        return parseBaseString(x, str, b, v);
      }
      str = str.replace(/(\d)_(?=\d)/g, "$1");
      if (isNumeric.test(str)) {
        x.s = str.charCodeAt(0) == 45 ? (str = str.slice(1), -1) : 1;
        return parseValidString(x, str);
      }
      if (STRICT) {
        throw Error(bignumberError + "Not a number: " + v);
      }
      x.s = x.c = x.e = null;
    } else {
      if (t != "string") {
        if (STRICT) {
          throw Error(bignumberError + "String expected: " + v);
        }
        v = String(v);
      }
      intCheck(b, 2, ALPHABET.length, "Base");
      parseBaseString(x, v.replace(whitespaceOrPlus, ""), b, v);
    }
  }
  BigNumber3.clone = clone;
  BigNumber3.ROUND_UP = 0;
  BigNumber3.ROUND_DOWN = 1;
  BigNumber3.ROUND_CEIL = 2;
  BigNumber3.ROUND_FLOOR = 3;
  BigNumber3.ROUND_HALF_UP = 4;
  BigNumber3.ROUND_HALF_DOWN = 5;
  BigNumber3.ROUND_HALF_EVEN = 6;
  BigNumber3.ROUND_HALF_CEIL = 7;
  BigNumber3.ROUND_HALF_FLOOR = 8;
  BigNumber3.EUCLID = 9;
  BigNumber3.config = BigNumber3.set = function(obj) {
    var p, v;
    if (obj != null) {
      if (typeof obj == "object") {
        if (obj.hasOwnProperty(p = "DECIMAL_PLACES")) {
          DECIMAL_PLACES = intCheck(obj[p], 0, MAX, p);
        }
        if (obj.hasOwnProperty(p = "ROUNDING_MODE")) {
          ROUNDING_MODE = intCheck(obj[p], 0, 8, p);
        }
        if (obj.hasOwnProperty(p = "EXPONENTIAL_AT")) {
          v = obj[p];
          if (isArray(v)) {
            intCheck(v[0], -MAX, 0, p);
            intCheck(v[1], 0, MAX, p);
            TO_EXP_NEG = v[0];
            TO_EXP_POS = v[1];
          } else {
            TO_EXP_NEG = -(TO_EXP_POS = intCheck(v, -MAX, MAX, p) < 0 ? -v : v);
          }
        }
        if (obj.hasOwnProperty(p = "RANGE")) {
          v = obj[p];
          if (v) {
            if (isArray(v)) {
              intCheck(v[0], -MAX, -1, p);
              intCheck(v[1], 1, MAX, p);
              MIN_EXP = v[0];
              MAX_EXP = v[1];
            } else {
              MIN_EXP = -(MAX_EXP = intCheck(v, -MAX, MAX, p) < 0 ? -v : v);
            }
          } else {
            throw Error(bignumberError + p + " cannot be zero: " + v);
          }
        }
        if (obj.hasOwnProperty(p = "CRYPTO")) {
          v = obj[p];
          if (v === !!v) {
            if (v) {
              if (typeof crypto != "undefined" && crypto && (crypto.getRandomValues || crypto.randomBytes)) {
                CRYPTO = v;
              } else {
                CRYPTO = !v;
                throw Error(bignumberError + "crypto unavailable");
              }
            } else {
              CRYPTO = v;
            }
          } else {
            throw Error(bignumberError + p + " not true or false: " + v);
          }
        }
        if (obj.hasOwnProperty(p = "STRICT")) {
          v = obj[p];
          if (v === !!v) {
            STRICT = v;
          } else {
            throw Error(bignumberError + p + " not true or false: " + v);
          }
        }
        if (obj.hasOwnProperty(p = "MODULO_MODE")) {
          MODULO_MODE = intCheck(obj[p], 0, 9, p);
        }
        if (obj.hasOwnProperty(p = "POW_PRECISION")) {
          POW_PRECISION = intCheck(obj[p], 0, MAX, p);
        }
        if (obj.hasOwnProperty(p = "FORMAT")) {
          v = obj[p];
          if (typeof v == "object") {
            for (p in v) {
              if (v.hasOwnProperty(p) && FORMAT.hasOwnProperty(p)) {
                FORMAT[p] = v[p];
              }
            }
          } else {
            throw Error(bignumberError + p + " not an object: " + v);
          }
        }
        if (obj.hasOwnProperty(p = "ALPHABET")) {
          v = obj[p];
          if (typeof v == "string" && !/^.?$|[+\-.\s]|(.).*\1/.test(v)) {
            ALPHABET = v;
          } else {
            throw Error(bignumberError + p + " invalid: " + v);
          }
        }
      } else {
        throw Error(bignumberError + "Object expected: " + obj);
      }
    }
    return {
      DECIMAL_PLACES,
      ROUNDING_MODE,
      EXPONENTIAL_AT: [TO_EXP_NEG, TO_EXP_POS],
      RANGE: [MIN_EXP, MAX_EXP],
      CRYPTO,
      STRICT,
      MODULO_MODE,
      POW_PRECISION,
      FORMAT,
      ALPHABET
    };
  };
  BigNumber3.fromFormat = function(str, options) {
    if (typeof str !== "string") {
      throw Error(bignumberError + "Not a string: " + str);
    }
    if (options == null) {
      options = FORMAT;
    } else if (typeof options != "object") {
      throw Error(bignumberError + "Argument not an object: " + options);
    } else {
      options = resolveFormatOptions(options);
    }
    var i, isNeg, integerPart, fractionPart, negativeSign = options.negativeSign || "-", positiveSign = options.positiveSign || "", prefix = options.prefix || "", suffix = options.suffix || "", groupSeparator = options.groupSeparator || "", decimalSeparator = options.decimalSeparator || ".", fractionGroupSeparator = options.fractionGroupSeparator || "";
    if (prefix && str.indexOf(prefix) === 0) str = str.slice(prefix.length);
    if (suffix && str.length >= suffix.length && str.lastIndexOf(suffix) === str.length - suffix.length) {
      str = str.slice(0, -suffix.length);
    }
    if (negativeSign && str.indexOf(negativeSign) === 0) {
      str = str.slice(negativeSign.length);
      isNeg = true;
    } else if (positiveSign && str.indexOf(positiveSign) === 0) {
      str = str.slice(positiveSign.length);
    }
    i = str.indexOf(decimalSeparator);
    if (i < 0) {
      if (groupSeparator) {
        while (str.indexOf(groupSeparator) > -1) {
          str = str.replace(groupSeparator, "");
        }
      }
    } else {
      integerPart = str.slice(0, i);
      fractionPart = str.slice(i + decimalSeparator.length);
      if (groupSeparator) {
        while (integerPart.indexOf(groupSeparator) > -1) {
          integerPart = integerPart.replace(groupSeparator, "");
        }
      }
      if (fractionGroupSeparator) {
        while (fractionPart.indexOf(fractionGroupSeparator) > -1) {
          fractionPart = fractionPart.replace(fractionGroupSeparator, "");
        }
      }
      str = integerPart + "." + fractionPart;
    }
    return new BigNumber3(isNeg ? "-" + str : str);
  };
  BigNumber3.isBigNumber = function(v) {
    if (!v || v._isBigNumber !== true) return false;
    var i, n, c = v.c, e = v.e, s = v.s;
    if (!isArray(c)) {
      return c === null && e === null && (s === null || s === 1 || s === -1);
    }
    if (s !== 1 && s !== -1 || e < -MAX || e > MAX || e !== mathfloor(e)) {
      return false;
    }
    if (c[0] === 0) {
      return e === 0 && c.length === 1;
    }
    i = (e + 1) % LOG_BASE;
    if (i < 1) i += LOG_BASE;
    if (String(c[0]).length !== i) {
      return false;
    }
    for (i = 0; i < c.length; i++) {
      n = c[i];
      if (n < 0 || n >= BASE || n !== mathfloor(n)) return false;
    }
    return !!n;
  };
  BigNumber3.maximum = BigNumber3.max = function() {
    return maxOrMin(arguments, -1);
  };
  BigNumber3.minimum = BigNumber3.min = function() {
    return maxOrMin(arguments, 1);
  };
  BigNumber3.random = (function() {
    var pow2_53 = 9007199254740992;
    var random53bitInt = Math.random() * pow2_53 & 2097151 ? function() {
      return mathfloor(Math.random() * pow2_53);
    } : function() {
      return (Math.random() * 1073741824 | 0) * 8388608 + (Math.random() * 8388608 | 0);
    };
    return function(dp) {
      var a, b, e, k, v, i = 0, c = [], rand = new BigNumber3(ONE);
      dp = dp == null ? DECIMAL_PLACES : intCheck(dp, 0, MAX);
      k = mathceil(dp / LOG_BASE);
      if (CRYPTO) {
        if (crypto.getRandomValues) {
          a = crypto.getRandomValues(new Uint32Array(k *= 2));
          for (; i < k; ) {
            v = a[i] * 131072 + (a[i + 1] >>> 11);
            if (v >= 9e15) {
              b = crypto.getRandomValues(new Uint32Array(2));
              a[i] = b[0];
              a[i + 1] = b[1];
            } else {
              c.push(v % 1e14);
              i += 2;
            }
          }
          i = k / 2;
        } else if (crypto.randomBytes) {
          a = crypto.randomBytes(k *= 7);
          for (; i < k; ) {
            v = (a[i] & 31) * 281474976710656 + a[i + 1] * 1099511627776 + a[i + 2] * 4294967296 + a[i + 3] * 16777216 + (a[i + 4] << 16) + (a[i + 5] << 8) + a[i + 6];
            if (v >= 9e15) {
              crypto.randomBytes(7).copy(a, i);
            } else {
              c.push(v % 1e14);
              i += 7;
            }
          }
          i = k / 7;
        } else {
          CRYPTO = false;
          throw Error(bignumberError + "crypto unavailable");
        }
      }
      if (!CRYPTO) {
        for (; i < k; ) {
          v = random53bitInt();
          if (v < 9e15) c[i++] = v % 1e14;
        }
      }
      k = c[--i];
      dp %= LOG_BASE;
      if (k && dp) {
        v = POWS_TEN[LOG_BASE - dp];
        c[i] = mathfloor(k / v) * v;
      }
      for (; c[i] === 0; c.pop(), i--) ;
      if (i < 0) {
        c = [e = 0];
      } else {
        for (e = -1; c[0] === 0; c.splice(0, 1), e -= LOG_BASE) ;
        for (i = 1, v = c[0]; v >= 10; v /= 10, i++) ;
        if (i < LOG_BASE) e -= LOG_BASE - i;
      }
      rand.e = e;
      rand.c = c;
      return rand;
    };
  })();
  BigNumber3.sum = function() {
    var i = 1, sum = new BigNumber3(arguments.length ? arguments[0] : 0);
    for (; i < arguments.length; ) sum = sum.plus(arguments[i++]);
    return sum;
  };
  function parseValidString(x, str) {
    var e, i, len;
    if ((e = str.indexOf(".")) > -1) str = str.replace(".", "");
    if ((i = str.search(/e/i)) > 0) {
      if (e < 0) e = i;
      e += +str.slice(i + 1);
      str = str.substring(0, i);
    } else if (e < 0) {
      e = str.length;
    }
    for (i = 0; str.charCodeAt(i) === 48; i++) ;
    for (len = str.length; str.charCodeAt(--len) === 48; ) ;
    if (str = str.slice(i, ++len)) {
      len -= i;
      e = e - i - 1;
      if (e > MAX_EXP) {
        x.c = x.e = null;
      } else if (e < MIN_EXP) {
        x.c = [x.e = 0];
      } else {
        x.e = e;
        x.c = [];
        i = (e + 1) % LOG_BASE;
        if (e < 0) i += LOG_BASE;
        if (i < len) {
          if (i) x.c.push(+str.slice(0, i));
          for (len -= LOG_BASE; i < len; ) {
            x.c.push(+str.slice(i, i += LOG_BASE));
          }
          i = LOG_BASE - (str = str.slice(i)).length;
        } else {
          i -= len;
        }
        for (; i--; str += "0") ;
        x.c.push(+str);
      }
    } else {
      x.c = [x.e = 0];
    }
  }
  function parseBaseString(x, str, b, v) {
    var c, len, alphabet = ALPHABET.slice(0, b), i = 0, clean = "", hasDot = false, prevIsNumeral = false, caseChanged = false;
    x.s = str.charCodeAt(0) === 45 ? (str = str.slice(1), -1) : 1;
    for (len = str.length; i < len; i++) {
      c = str.charAt(i);
      if (alphabet.indexOf(c) >= 0) {
        clean += c;
        prevIsNumeral = true;
        continue;
      }
      if (c == "_") {
        if (prevIsNumeral && i + 1 < len) {
          prevIsNumeral = false;
          continue;
        }
      } else if (c == ".") {
        if (i == 0 || !hasDot && prevIsNumeral) {
          if (i + 1 == len) break;
          if (i == 0) clean = "0";
          clean += c;
          hasDot = true;
          prevIsNumeral = false;
          continue;
        }
      } else if (!caseChanged) {
        if (str == str.toUpperCase() && alphabet == alphabet.toLowerCase() && (str = str.toLowerCase()) || str == str.toLowerCase() && alphabet == alphabet.toUpperCase() && (str = str.toUpperCase())) {
          i = -1;
          clean = "";
          caseChanged = true;
          hasDot = prevIsNumeral = false;
          continue;
        }
      }
      if (STRICT) {
        throw Error(bignumberError + "Not a base " + b + " number: " + v);
      }
      x.s = x.c = x.e = null;
      return;
    }
    parseValidString(x, convertBase(clean, b, 10, x.s));
  }
  convertBase = /* @__PURE__ */ (function() {
    var decimal = "0123456789";
    function toBaseOut(str, baseIn, baseOut, alphabet) {
      var j, arr = [0], arrL, i = 0, len = str.length;
      for (; i < len; ) {
        for (arrL = arr.length; arrL--; arr[arrL] *= baseIn) ;
        arr[0] += alphabet.indexOf(str.charAt(i++));
        for (j = 0; j < arr.length; j++) {
          if (arr[j] > baseOut - 1) {
            if (arr[j + 1] == null) arr[j + 1] = 0;
            arr[j + 1] += arr[j] / baseOut | 0;
            arr[j] %= baseOut;
          }
        }
      }
      return arr.reverse();
    }
    return function(str, baseIn, baseOut, sign, callerIsToString) {
      var alphabet, d, e, j, k, r, x, xc, y, i = str.indexOf("."), dp = DECIMAL_PLACES, rm = ROUNDING_MODE;
      if (i >= 0) {
        k = POW_PRECISION;
        POW_PRECISION = 0;
        str = str.replace(".", "");
        y = new BigNumber3(baseIn);
        x = y.pow(str.length - i);
        POW_PRECISION = k;
        y.c = toBaseOut(
          toFixedPoint(coeffToString(x.c), x.e, "0"),
          10,
          baseOut,
          decimal
        );
        y.e = y.c.length;
      }
      xc = toBaseOut(str, baseIn, baseOut, callerIsToString ? (alphabet = ALPHABET, decimal) : (alphabet = decimal, ALPHABET));
      e = k = xc.length;
      for (; xc[--k] == 0; xc.pop()) ;
      if (!xc[0]) return alphabet.charAt(0);
      if (i < 0) {
        --e;
      } else {
        x.c = xc;
        x.e = e;
        x.s = sign;
        k = baseOut % 2 ? mathceil((str.length - i) * Math.LN10 / Math.log(baseOut)) + 1 : 0;
        x = div(x, y, dp + k, rm, baseOut);
        xc = x.c;
        r = x.r;
        e = x.e;
      }
      d = e + dp + 1;
      i = xc[d];
      k = baseOut / 2;
      if (baseOut % 2 && rm > 3) {
        for (j = d; xc[j] == k - 0.5; ) j++;
        if (j > d && xc[j] == null && r) {
          for (i = j = 0; j < d; ) i += xc[j++];
          r = rm == 4 || rm == 6 && i & 1 || rm == (x.s < 0 ? 8 : 7);
        } else {
          r = xc[j] > k;
        }
      } else {
        r = r || d < 0 || xc[d + 1] != null;
        r = rm < 4 ? (i != null || r) && (rm == 0 || rm == (x.s < 0 ? 3 : 2)) : i > k || i == k && (rm == 4 || r || rm == 6 && xc[d - 1] & 1 || rm == (x.s < 0 ? 8 : 7));
      }
      if (d < 1 || !xc[0]) {
        str = r ? toFixedPoint(alphabet.charAt(1), -dp, alphabet.charAt(0)) : alphabet.charAt(0);
      } else {
        if (d < xc.length) xc.length = d;
        if (r) {
          for (--baseOut; ++xc[--d] > baseOut; ) {
            xc[d] = 0;
            if (!d) {
              ++e;
              xc = [1].concat(xc);
            }
          }
        }
        for (k = xc.length; !xc[--k]; ) ;
        for (i = 0, str = ""; i <= k; str += alphabet.charAt(xc[i++])) ;
        str = toFixedPoint(str, e, alphabet.charAt(0));
      }
      return str;
    };
  })();
  div = /* @__PURE__ */ (function() {
    function multiply(x, k, base) {
      var m, temp, xlo, xhi, carry = 0, i = x.length, klo = k % SQRT_BASE, khi = k / SQRT_BASE | 0;
      for (x = x.slice(); i--; ) {
        xlo = x[i] % SQRT_BASE;
        xhi = x[i] / SQRT_BASE | 0;
        m = khi * xlo + xhi * klo;
        temp = klo * xlo + m % SQRT_BASE * SQRT_BASE + carry;
        carry = (temp / base | 0) + (m / SQRT_BASE | 0) + khi * xhi;
        x[i] = temp % base;
      }
      if (carry) x = [carry].concat(x);
      return x;
    }
    function compare2(a, b, aL, bL) {
      var i, cmp;
      if (aL != bL) {
        cmp = aL > bL ? 1 : -1;
      } else {
        for (i = cmp = 0; i < aL; i++) {
          if (a[i] != b[i]) {
            cmp = a[i] > b[i] ? 1 : -1;
            break;
          }
        }
      }
      return cmp;
    }
    function subtract(a, b, aL, base) {
      var i = 0;
      for (; aL--; ) {
        a[aL] -= i;
        i = a[aL] < b[aL] ? 1 : 0;
        a[aL] = i * base + a[aL] - b[aL];
      }
      for (; !a[0] && a.length > 1; a.splice(0, 1)) ;
    }
    return function(x, y, dp, rm, base) {
      var cmp, e, i, more, n, prod, prodL, q, qc, rem, remL, rem0, xi, xL, yc0, yL, yz, s = x.s == y.s ? 1 : -1, xc = x.c, yc = y.c;
      if (!xc || !xc[0] || !yc || !yc[0]) {
        return new BigNumber3(
          // Return NaN if either NaN, or both Infinity or 0.
          !x.s || !y.s || (xc ? yc && xc[0] == yc[0] : !yc) ? NaN : (
            // Return ±0 if x is ±0 or y is ±Infinity, or return ±Infinity as y is ±0.
            xc && xc[0] == 0 || !yc ? s * 0 : s / 0
          )
        );
      }
      q = new BigNumber3(s);
      qc = q.c = [];
      e = x.e - y.e;
      s = dp + e + 1;
      if (!base) {
        base = BASE;
        e = bitFloor(x.e / LOG_BASE) - bitFloor(y.e / LOG_BASE);
        s = s / LOG_BASE | 0;
      }
      for (i = 0; yc[i] == (xc[i] || 0); i++) ;
      if (yc[i] > (xc[i] || 0)) e--;
      if (s < 0) {
        qc.push(1);
        more = true;
      } else {
        xL = xc.length;
        yL = yc.length;
        i = 0;
        s += 2;
        n = mathfloor(base / (yc[0] + 1));
        if (n > 1) {
          yc = multiply(yc, n, base);
          xc = multiply(xc, n, base);
          yL = yc.length;
          xL = xc.length;
        }
        xi = yL;
        rem = xc.slice(0, yL);
        remL = rem.length;
        for (; remL < yL; rem[remL++] = 0) ;
        yz = yc.slice();
        yz = [0].concat(yz);
        yc0 = yc[0];
        if (yc[1] >= base / 2) yc0++;
        do {
          n = 0;
          cmp = compare2(yc, rem, yL, remL);
          if (cmp < 0) {
            rem0 = rem[0];
            if (yL != remL) rem0 = rem0 * base + (rem[1] || 0);
            n = mathfloor(rem0 / yc0);
            if (n > 1) {
              if (n >= base) n = base - 1;
              prod = multiply(yc, n, base);
              prodL = prod.length;
              remL = rem.length;
              while (compare2(prod, rem, prodL, remL) == 1) {
                n--;
                subtract(prod, yL < prodL ? yz : yc, prodL, base);
                prodL = prod.length;
                cmp = 1;
              }
            } else {
              if (n == 0) {
                cmp = n = 1;
              }
              prod = yc.slice();
              prodL = prod.length;
            }
            if (prodL < remL) prod = [0].concat(prod);
            subtract(rem, prod, remL, base);
            remL = rem.length;
            if (cmp == -1) {
              while (compare2(yc, rem, yL, remL) < 1) {
                n++;
                subtract(rem, yL < remL ? yz : yc, remL, base);
                remL = rem.length;
              }
            }
          } else if (cmp === 0) {
            n++;
            rem = [0];
          }
          qc[i++] = n;
          if (rem[0]) {
            rem[remL++] = xc[xi] || 0;
          } else {
            rem = [xc[xi]];
            remL = 1;
          }
        } while ((xi++ < xL || rem[0] != null) && s--);
        more = rem[0] != null;
        if (!qc[0]) qc.splice(0, 1);
      }
      if (base == BASE) {
        for (i = 1, s = qc[0]; s >= 10; s /= 10, i++) ;
        round(q, dp + (q.e = i + e * LOG_BASE - 1) + 1, rm, more);
      } else {
        q.e = e;
        q.r = +more;
      }
      return q;
    };
  })();
  function format(n, i, rm, id) {
    var c0, e, ne, len, str;
    rm = rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8);
    if (!n.c) return n.toString();
    c0 = n.c[0];
    ne = n.e;
    if (i == null) {
      str = coeffToString(n.c);
      str = id == 1 || id == 2 && (ne <= TO_EXP_NEG || ne >= TO_EXP_POS) ? toExponential(str, ne) : toFixedPoint(str, ne, "0");
    } else {
      e = MAX_EXP;
      MAX_EXP = 1 / 0;
      n = round(new BigNumber3(n), i, rm);
      MAX_EXP = e;
      e = n.e;
      str = coeffToString(n.c);
      len = str.length;
      if (id == 1 || id == 2 && (i <= e || e <= TO_EXP_NEG)) {
        for (; len < i; str += "0", len++) ;
        str = toExponential(str, e);
      } else {
        i -= ne + (id === 2 && e > ne);
        str = toFixedPoint(str, e, "0");
        if (e + 1 > len) {
          if (--i > 0) for (str += "."; i--; str += "0") ;
        } else {
          i += e - len;
          if (i > 0) {
            if (e + 1 == len) str += ".";
            for (; i--; str += "0") ;
          }
        }
      }
    }
    return n.s < 0 && c0 ? "-" + str : str;
  }
  function maxOrMin(args, n) {
    var k, y, i = 1, x = new BigNumber3(args[0]);
    for (; i < args.length; i++) {
      y = new BigNumber3(args[i]);
      if (!y.s || (k = compare(x, y)) === n || k === 0 && x.s === n) {
        x = y;
      }
    }
    return x;
  }
  function normalise(n, c, e) {
    var i = 1, j = c.length;
    for (; !c[--j]; c.pop()) ;
    for (j = c[0]; j >= 10; j /= 10, i++) ;
    if ((e = i + e * LOG_BASE - 1) > MAX_EXP) {
      n.c = n.e = null;
    } else if (e < MIN_EXP) {
      n.c = [n.e = 0];
    } else {
      n.e = e;
      n.c = c;
    }
    return n;
  }
  function resolveFormatOptions(options) {
    var key, resolved = {};
    for (key in FORMAT) {
      if (FORMAT.hasOwnProperty(key)) {
        resolved[key] = options[key] === void 0 ? FORMAT[key] : options[key];
      }
    }
    return resolved;
  }
  function round(x, sd, rm, r) {
    var d, i, j, k, n, ni, rd, xc = x.c, pows10 = POWS_TEN;
    if (xc) {
      out: {
        for (d = 1, k = xc[0]; k >= 10; k /= 10, d++) ;
        i = sd - d;
        if (i < 0) {
          i += LOG_BASE;
          j = sd;
          n = xc[ni = 0];
          rd = mathfloor(n / pows10[d - j - 1] % 10);
        } else {
          ni = mathceil((i + 1) / LOG_BASE);
          if (ni >= xc.length) {
            if (r) {
              for (; xc.length <= ni; xc.push(0)) ;
              n = rd = 0;
              d = 1;
              i %= LOG_BASE;
              j = i - LOG_BASE + 1;
            } else {
              break out;
            }
          } else {
            n = k = xc[ni];
            for (d = 1; k >= 10; k /= 10, d++) ;
            i %= LOG_BASE;
            j = i - LOG_BASE + d;
            rd = j < 0 ? 0 : mathfloor(n / pows10[d - j - 1] % 10);
          }
        }
        r = r || sd < 0 && xc[0] || // Are there any non-zero digits after the rounding digit?
        // The expression  n % pows10[d - j - 1]  returns all digits of n to the right
        // of the digit at j, e.g. if n is 908714 and j is 2, the expression gives 714.
        xc[ni + 1] != null || (j < 0 ? n : n % pows10[d - j - 1]);
        r = rm < 4 ? (rd || r) && (rm == 0 || rm == (x.s < 0 ? 3 : 2)) : rd > 5 || rd == 5 && (rm == 4 || r || rm == 6 && // Check whether the digit to the left of the rounding digit is odd.
        (i > 0 ? j > 0 ? n / pows10[d - j] : 0 : xc[ni - 1]) % 10 & 1 || rm == (x.s < 0 ? 8 : 7));
        if (sd < 1 || !xc[0]) {
          xc.length = 0;
          if (r) {
            sd -= x.e + 1;
            xc[0] = pows10[(LOG_BASE - sd % LOG_BASE) % LOG_BASE];
            x.e = -sd || 0;
          } else {
            xc[0] = x.e = 0;
          }
          return x;
        }
        if (i == 0) {
          xc.length = ni;
          k = 1;
          ni--;
        } else {
          xc.length = ni + 1;
          k = pows10[LOG_BASE - i];
          xc[ni] = j > 0 ? mathfloor(n / pows10[d - j] % pows10[j]) * k : 0;
        }
        if (r) {
          for (; ; ) {
            if (ni == 0) {
              for (i = 1, j = xc[0]; j >= 10; j /= 10, i++) ;
              j = xc[0] += k;
              for (k = 1; j >= 10; j /= 10, k++) ;
              if (i != k) {
                x.e++;
                if (xc[0] == BASE) xc[0] = 1;
              }
              break;
            } else {
              xc[ni] += k;
              if (xc[ni] != BASE) break;
              xc[ni--] = 0;
              k = 1;
            }
          }
        }
        for (i = xc.length; xc[--i] === 0; xc.pop()) ;
      }
      if (x.e > MAX_EXP) {
        x.c = x.e = null;
      } else if (x.e < MIN_EXP) {
        x.c = [x.e = 0];
      }
    }
    return x;
  }
  function valueOf(n) {
    var str, e = n.e;
    if (e === null) return n.toString();
    str = coeffToString(n.c);
    str = e <= TO_EXP_NEG || e >= TO_EXP_POS ? toExponential(str, e) : toFixedPoint(str, e, "0");
    return n.s < 0 ? "-" + str : str;
  }
  P.absoluteValue = P.abs = function() {
    var x = new BigNumber3(this);
    if (x.s < 0) x.s = 1;
    return x;
  };
  P.comparedTo = function(y, b) {
    return compare(this, y instanceof BigNumber3 && b == null ? y : new BigNumber3(y, b));
  };
  P.decimalPlaces = P.dp = function(dp, rm) {
    var c, n, v, x = this;
    if (dp != null) {
      return round(
        new BigNumber3(x),
        intCheck(dp, -MAX, MAX) + x.e + 1,
        rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8)
      );
    }
    if (!(c = x.c)) return null;
    n = ((v = c.length - 1) - bitFloor(this.e / LOG_BASE)) * LOG_BASE;
    if (v = c[v]) for (; v % 10 == 0; v /= 10, n--) ;
    if (n < 0) n = 0;
    return n;
  };
  P.dividedBy = P.div = function(y, b) {
    return div(this, new BigNumber3(y, b), DECIMAL_PLACES, ROUNDING_MODE);
  };
  P.dividedToIntegerBy = P.idiv = function(y, b) {
    return div(this, new BigNumber3(y, b), 0, 1);
  };
  P.exponentiatedBy = P.pow = function(n, m) {
    var half, i, k, mod, more, nIsBig, nIsNeg, nIsOdd, y, x = this;
    n = new BigNumber3(n);
    if (n.c && !n.isInteger()) {
      throw Error(bignumberError + "Exponent not an integer: " + valueOf(n));
    }
    if (m != null) m = new BigNumber3(m);
    nIsBig = n.e > 14;
    if (!x.c || !x.c[0] || x.c[0] == 1 && !x.e && x.c.length == 1 || !n.c || !n.c[0]) {
      y = new BigNumber3(Math.pow(+valueOf(x), nIsBig ? n.s * (2 - isOdd(n)) : +valueOf(n)));
      return m ? y.mod(m) : y;
    }
    nIsNeg = n.s < 0;
    if (m) {
      if (m.c ? !m.c[0] : !m.s) return new BigNumber3(NaN);
      if (!nIsNeg && x.isInteger() && m.isInteger()) {
        mod = MODULO_MODE == 6 ? m.times(2) : m;
        x = modulo(x, mod, 1);
      }
    } else if (n.e > 9 && (x.e > 0 || x.e < -1 || (x.e == 0 ? x.c[0] > 1 || nIsBig && x.c[1] >= 24e7 : x.c[0] < 8e13 || nIsBig && x.c[0] <= 9999975e7))) {
      k = x.s < 0 && isOdd(n) ? -0 : 0;
      if (x.e > -1) k = 1 / k;
      return new BigNumber3(nIsNeg ? 1 / k : k);
    } else if (POW_PRECISION) {
      k = mathceil(POW_PRECISION / LOG_BASE + 2);
    }
    if (nIsBig) {
      half = new BigNumber3(0.5);
      if (nIsNeg) n.s = 1;
      nIsOdd = isOdd(n);
    } else {
      i = Math.abs(+valueOf(n));
      nIsOdd = i % 2;
    }
    y = new BigNumber3(ONE);
    for (; ; ) {
      if (nIsOdd) {
        y = y.times(x);
        if (!y.c) break;
        if (k) {
          if (y.c.length > k) y.c.length = k;
        } else if (mod) {
          y = modulo(y, mod, 1);
        }
      }
      if (i) {
        i = mathfloor(i / 2);
        if (i === 0) break;
        nIsOdd = i % 2;
      } else {
        n = n.times(half);
        round(n, n.e + 1, 1);
        if (n.e > 14) {
          nIsOdd = isOdd(n);
        } else {
          i = +valueOf(n);
          if (i === 0) break;
          nIsOdd = i % 2;
        }
      }
      x = x.times(x);
      if (k) {
        if (x.c && x.c.length > k) x.c.length = k;
      } else if (mod) {
        x = modulo(x, mod, 1);
      }
    }
    if (mod) {
      if (MODULO_MODE == 1) return y;
      if (y.isZero()) return new BigNumber3(ROUNDING_MODE == 3 ? -0 : 0);
    }
    if (nIsNeg) y = ONE.div(y);
    return m ? y.mod(m) : k ? round(y, POW_PRECISION, ROUNDING_MODE, more) : y;
  };
  P.integerValue = function(rm) {
    var n = new BigNumber3(this);
    return round(n, n.e + 1, rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8));
  };
  P.isEqualTo = P.eq = function(y, b) {
    return this.comparedTo(y, b) === 0;
  };
  P.isFinite = function() {
    return !!this.c;
  };
  P.isGreaterThan = P.gt = function(y, b) {
    return this.comparedTo(y, b) > 0;
  };
  P.isGreaterThanOrEqualTo = P.gte = function(y, b) {
    return (b = this.comparedTo(y, b)) === 1 || b === 0;
  };
  P.isInteger = function() {
    return !!this.c && bitFloor(this.e / LOG_BASE) > this.c.length - 2;
  };
  P.isLessThan = P.lt = function(y, b) {
    return this.comparedTo(y, b) < 0;
  };
  P.isLessThanOrEqualTo = P.lte = function(y, b) {
    return (b = this.comparedTo(y, b)) === -1 || b === 0;
  };
  P.isNaN = function() {
    return !this.s;
  };
  P.isNegative = function() {
    return this.s < 0;
  };
  P.isPositive = function() {
    return this.s > 0;
  };
  P.isZero = function() {
    return !!this.c && this.c[0] == 0;
  };
  P.minus = function(y, b) {
    var i, j, t, xLTy, x = this, a = x.s;
    y = new BigNumber3(y, b);
    b = y.s;
    if (!a || !b) return new BigNumber3(NaN);
    if (a != b) {
      y.s = -b;
      return x.plus(y);
    }
    var xe = x.e / LOG_BASE, ye = y.e / LOG_BASE, xc = x.c, yc = y.c;
    if (!xe || !ye) {
      if (!xc || !yc) return xc ? (y.s = -b, y) : new BigNumber3(yc ? x : NaN);
      if (!xc[0] || !yc[0]) {
        return yc[0] ? (y.s = -b, y) : new BigNumber3(xc[0] ? x : (
          // IEEE 754 (2008) 6.3: n - n = -0 when rounding to -Infinity
          ROUNDING_MODE == 3 ? -0 : 0
        ));
      }
    }
    xe = bitFloor(xe);
    ye = bitFloor(ye);
    xc = xc.slice();
    if (a = xe - ye) {
      if (xLTy = a < 0) {
        a = -a;
        t = xc;
      } else {
        ye = xe;
        t = yc;
      }
      t.reverse();
      for (b = a; b--; t.push(0)) ;
      t.reverse();
    } else {
      j = (xLTy = (a = xc.length) < (b = yc.length)) ? a : b;
      for (a = b = 0; b < j; b++) {
        if (xc[b] != yc[b]) {
          xLTy = xc[b] < yc[b];
          break;
        }
      }
    }
    if (xLTy) {
      t = xc;
      xc = yc;
      yc = t;
      y.s = -y.s;
    }
    b = (j = yc.length) - (i = xc.length);
    if (b > 0) for (; b--; xc[i++] = 0) ;
    b = BASE - 1;
    for (; j > a; ) {
      if (xc[--j] < yc[j]) {
        for (i = j; i && !xc[--i]; xc[i] = b) ;
        --xc[i];
        xc[j] += BASE;
      }
      xc[j] -= yc[j];
    }
    for (; xc[0] == 0; xc.splice(0, 1), --ye) ;
    if (!xc[0]) {
      y.s = ROUNDING_MODE == 3 ? -1 : 1;
      y.c = [y.e = 0];
      return y;
    }
    return normalise(y, xc, ye);
  };
  P.modulo = P.mod = function(y, b) {
    return modulo(this, new BigNumber3(y, b), MODULO_MODE);
  };
  function modulo(x, y, mode) {
    var q, s, minExp, maxExp;
    if (!x.c || !y.s || y.c && !y.c[0]) {
      return new BigNumber3(NaN);
    } else if (!y.c || x.c && !x.c[0]) {
      return new BigNumber3(x);
    }
    minExp = MIN_EXP;
    maxExp = MAX_EXP;
    MIN_EXP = -1 / 0;
    MAX_EXP = 1 / 0;
    if (mode == 9) {
      s = y.s;
      y.s = 1;
      q = div(x, y, 0, 3);
      y.s = s;
      q.s *= s;
    } else {
      q = div(x, y, 0, mode);
    }
    y = x.minus(q.times(y));
    MIN_EXP = minExp;
    MAX_EXP = maxExp;
    y = new BigNumber3(y);
    if (!y.c[0] && mode == 1) y.s = x.s;
    return y;
  }
  P.multipliedBy = P.times = function(y, b) {
    var c, e, i, j, k, m, xcL, xlo, xhi, ycL, ylo, yhi, zc, base, sqrtBase, x = this, xc = x.c, yc = (y = new BigNumber3(y, b)).c;
    if (!xc || !yc || !xc[0] || !yc[0]) {
      if (!x.s || !y.s || xc && !xc[0] && !yc || yc && !yc[0] && !xc) {
        y.c = y.e = y.s = null;
      } else {
        y.s *= x.s;
        if (!xc || !yc) {
          y.c = y.e = null;
        } else {
          y.c = [0];
          y.e = 0;
        }
      }
      return y;
    }
    e = bitFloor(x.e / LOG_BASE) + bitFloor(y.e / LOG_BASE);
    y.s *= x.s;
    xcL = xc.length;
    ycL = yc.length;
    if (xcL < ycL) {
      zc = xc;
      xc = yc;
      yc = zc;
      i = xcL;
      xcL = ycL;
      ycL = i;
    }
    for (i = xcL + ycL, zc = []; i--; zc.push(0)) ;
    base = BASE;
    sqrtBase = SQRT_BASE;
    for (i = ycL; --i >= 0; ) {
      c = 0;
      ylo = yc[i] % sqrtBase;
      yhi = yc[i] / sqrtBase | 0;
      for (k = xcL, j = i + k; j > i; ) {
        xlo = xc[--k] % sqrtBase;
        xhi = xc[k] / sqrtBase | 0;
        m = yhi * xlo + xhi * ylo;
        xlo = ylo * xlo + m % sqrtBase * sqrtBase + zc[j] + c;
        c = (xlo / base | 0) + (m / sqrtBase | 0) + yhi * xhi;
        zc[j--] = xlo % base;
      }
      zc[j] = c;
    }
    if (c) {
      ++e;
    } else {
      zc.splice(0, 1);
    }
    return normalise(y, zc, e);
  };
  P.negated = function() {
    var x = new BigNumber3(this);
    x.s = -x.s || null;
    return x;
  };
  P.plus = function(y, b) {
    var t, x = this, a = x.s;
    y = new BigNumber3(y, b);
    b = y.s;
    if (!a || !b) return new BigNumber3(NaN);
    if (a != b) {
      y.s = -b;
      return x.minus(y);
    }
    var xe = x.e / LOG_BASE, ye = y.e / LOG_BASE, xc = x.c, yc = y.c;
    if (!xe || !ye) {
      if (!xc || !yc) return new BigNumber3(a / 0);
      if (!xc[0] || !yc[0]) return yc[0] ? y : new BigNumber3(xc[0] ? x : a * 0);
    }
    xe = bitFloor(xe);
    ye = bitFloor(ye);
    xc = xc.slice();
    if (a = xe - ye) {
      if (a > 0) {
        ye = xe;
        t = yc;
      } else {
        a = -a;
        t = xc;
      }
      t.reverse();
      for (; a--; t.push(0)) ;
      t.reverse();
    }
    a = xc.length;
    b = yc.length;
    if (a - b < 0) {
      t = yc;
      yc = xc;
      xc = t;
      b = a;
    }
    for (a = 0; b; ) {
      a = (xc[--b] = xc[b] + yc[b] + a) / BASE | 0;
      xc[b] = BASE === xc[b] ? 0 : xc[b] % BASE;
    }
    if (a) {
      xc = [a].concat(xc);
      ++ye;
    }
    return normalise(y, xc, ye);
  };
  P.precision = P.sd = function(sd, rm) {
    var c, n, v, x = this;
    if (sd != null && sd !== !!sd) {
      return round(
        new BigNumber3(x),
        intCheck(sd, 1, MAX),
        rm == null ? ROUNDING_MODE : intCheck(rm, 0, 8)
      );
    }
    if (!(c = x.c)) return null;
    v = c.length - 1;
    n = v * LOG_BASE + 1;
    if (v = c[v]) {
      for (; v % 10 == 0; v /= 10, n--) ;
      for (v = c[0]; v >= 10; v /= 10, n++) ;
    }
    if (sd && x.e + 1 > n) n = x.e + 1;
    return n;
  };
  P.shiftedBy = function(k) {
    var x = this;
    intCheck(k, -MAX_SAFE_INTEGER, MAX_SAFE_INTEGER);
    if (k >= MIN_EXP && k <= MAX_EXP) return x.times("1e" + k);
    if (!x.c || !x.c[0]) return new BigNumber3(x);
    return new BigNumber3((x.s < 0 ? "-" : "") + toExponential(coeffToString(x.c), x.e + k));
  };
  P.squareRoot = P.sqrt = function() {
    var m, n, r, rep, t, x = this, c = x.c, s = x.s, e = x.e, dp = DECIMAL_PLACES + 4, half = new BigNumber3("0.5");
    if (s !== 1 || !c || !c[0]) {
      return new BigNumber3(!s || s < 0 && (!c || c[0]) ? NaN : c ? x : 1 / 0);
    }
    s = Math.sqrt(+valueOf(x));
    if (s == 0 || s == 1 / 0) {
      n = coeffToString(c);
      if ((n.length + e) % 2 == 0) n += "0";
      s = Math.sqrt(+n);
      e = bitFloor((e + 1) / 2) - (e < 0 || e % 2);
      if (s == 1 / 0) {
        n = "5e" + e;
      } else {
        n = s.toExponential();
        n = n.slice(0, n.indexOf("e") + 1) + e;
      }
      r = new BigNumber3(n);
    } else {
      r = new BigNumber3(s + "");
    }
    if (r.c[0]) {
      e = r.e;
      s = e + dp;
      if (s < 3) s = 0;
      for (; ; ) {
        t = r;
        r = half.times(t.plus(div(x, t, dp, 1)));
        if (coeffToString(t.c).slice(0, s) === (n = coeffToString(r.c)).slice(0, s)) {
          if (r.e < e) --s;
          n = n.slice(s - 3, s + 1);
          if (n == "9999" || !rep && n == "4999") {
            if (!rep) {
              round(t, t.e + DECIMAL_PLACES + 2, 0);
              if (t.times(t).eq(x)) {
                r = t;
                break;
              }
            }
            dp += 4;
            s += 4;
            rep = 1;
          } else {
            if (!+n || !+n.slice(1) && n.charAt(0) == "5") {
              round(r, r.e + DECIMAL_PLACES + 2, 1);
              m = !r.times(r).eq(x);
            }
            break;
          }
        }
      }
    }
    return round(r, r.e + DECIMAL_PLACES + 1, ROUNDING_MODE, m);
  };
  if (typeof BigInt == "function") {
    P.toBigInt = function(rm) {
      var x = this;
      if (!x.c) return null;
      return BigInt(format(x, x.e + 1, rm));
    };
  }
  P.toExponential = function(dp, rm) {
    return format(this, dp == null ? dp : intCheck(dp, 0, MAX) + 1, rm, 1);
  };
  P.toFixed = function(dp, rm) {
    return format(this, dp == null ? dp : intCheck(dp, -MAX, MAX) + this.e + 1, rm);
  };
  P.toFormat = function(dp, rm, options) {
    var isNeg, min, max, str, x = this;
    if (options == null) {
      options = FORMAT;
      if (dp != null) {
        if (rm != null) {
          if (typeof rm == "object") {
            options = resolveFormatOptions(rm);
            rm = null;
          }
        } else if (typeof dp == "object" && !isArray(dp)) {
          options = resolveFormatOptions(dp);
          dp = rm = null;
        }
      }
    } else if (typeof options != "object") {
      throw Error(bignumberError + "Argument not an object: " + options);
    } else {
      options = resolveFormatOptions(options);
    }
    if (dp != null) {
      if (isArray(dp) && dp.length <= 2) {
        min = dp[0] == null ? 0 : dp[0];
        max = dp[1];
        dp = x.dp();
        if (max != null && dp > intCheck(max, 0, MAX)) dp = max;
        if (intCheck(min, 0, MAX) !== 0) {
          if (max != null && min > max) {
            throw Error(bignumberError + "Minimum must not exceed maximum");
          }
          if (dp < min) dp = min;
        }
      } else {
        intCheck(dp, -MAX, MAX);
      }
    }
    str = x.toFixed(dp, rm);
    isNeg = str.charCodeAt(0) === 45;
    if (isNeg) str = str.slice(1);
    if (x.c) {
      var i, arr = str.split("."), g1 = +options.groupSize, g2 = +options.secondaryGroupSize, groupSeparator = options.groupSeparator || "", intPart = arr[0], fractionPart = arr[1], len = intPart.length;
      if (g1 > 0 && g2) {
        i = g1;
        g1 = g2;
        g2 = i;
        len -= i;
      }
      if (g1 > 0 && len > 0) {
        i = len % g1 || g1;
        str = intPart.substr(0, i);
        for (; i < len; i += g1) {
          str += groupSeparator + intPart.substr(i, g1);
        }
        if (g2 > 0) str += groupSeparator + intPart.slice(i);
      } else {
        str = intPart;
      }
      if (fractionPart && min != null) {
        for (i = fractionPart.length; i > min && fractionPart.charAt(i - 1) == "0"; i--) ;
        fractionPart = fractionPart.slice(0, i);
      }
      if (fractionPart) {
        i = +options.fractionGroupSize;
        if (i) {
          fractionPart = fractionPart.replace(
            new RegExp("\\d{" + i + "}\\B", "g"),
            function(group) {
              return group + (options.fractionGroupSeparator || "");
            }
          );
        }
        str += (options.decimalSeparator || "") + fractionPart;
      }
    }
    return (options.prefix || "") + (isNeg ? options.negativeSign || "" : x.s > 0 ? options.positiveSign || "" : "") + str + (options.suffix || "");
  };
  P.toFraction = function(md) {
    var d, d0, d1, d2, e, exp, n, n0, n1, q, r, s, xd, xn, x = this, xc = x.c;
    if (md != null) {
      n = new BigNumber3(md);
      if (!n.isInteger() && (n.c || n.s !== 1) || n.lt(ONE)) {
        throw Error(bignumberError + "Argument " + (n.isInteger() ? "out of range: " : "not an integer: ") + valueOf(n));
      }
    }
    if (!xc) {
      return [new BigNumber3(x.s || 0), new BigNumber3(0)];
    }
    d = new BigNumber3(ONE);
    n1 = d0 = new BigNumber3(ONE);
    d1 = n0 = new BigNumber3(ONE);
    s = coeffToString(xc);
    e = d.e = s.length - x.e - 1;
    d.c[0] = POWS_TEN[(exp = e % LOG_BASE) < 0 ? LOG_BASE + exp : exp];
    md = !md || n.comparedTo(d) > 0 ? e > 0 ? d : n1 : n;
    exp = MAX_EXP;
    MAX_EXP = 1 / 0;
    n = new BigNumber3(s);
    xn = n;
    xd = d;
    n0.c[0] = 0;
    for (; d.c[0]; ) {
      q = div(n, d, 0, 1);
      d2 = d0.plus(q.times(d1));
      if (d2.comparedTo(md) == 1) break;
      d0 = d1;
      d1 = d2;
      n1 = n0.plus(q.times(d2 = n1));
      n0 = d2;
      d = n.minus(q.times(d2 = d));
      n = d2;
    }
    d2 = div(md.minus(d0), d1, 0, 1);
    n0 = n0.plus(d2.times(n1));
    d0 = d0.plus(d2.times(d1));
    r = n1.times(xd).minus(xn.times(d1)).abs().times(d0).comparedTo(
      n0.times(xd).minus(xn.times(d0)).abs().times(d1)
    ) < 1 ? [n1, d1] : [n0, d0];
    r[0].s = x.s;
    MAX_EXP = exp;
    return r;
  };
  P.toNumber = function() {
    return +valueOf(this);
  };
  P.toObject = function() {
    var x = this;
    return {
      c: x.c ? x.c.slice() : null,
      e: x.e,
      s: x.s
    };
  };
  P.toPrecision = function(sd, rm) {
    return format(this, sd == null ? sd : intCheck(sd, 1, MAX), rm, 2);
  };
  P.toString = function(b) {
    var str, n = this, s = n.s, e = n.e;
    if (e === null) {
      if (s) {
        str = "Infinity";
        if (s < 0) str = "-" + str;
      } else {
        str = "NaN";
      }
    } else {
      if (b == null) {
        str = e <= TO_EXP_NEG || e >= TO_EXP_POS ? toExponential(coeffToString(n.c), e) : toFixedPoint(coeffToString(n.c), e, "0");
      } else {
        intCheck(b, 2, ALPHABET.length, "Base");
        str = convertBase(toFixedPoint(coeffToString(n.c), e, "0"), 10, b, s, true);
      }
      if (s < 0 && n.c[0]) str = "-" + str;
    }
    return str;
  };
  P.valueOf = P.toJSON = function() {
    return valueOf(this);
  };
  P._isBigNumber = true;
  if (configObject != null) BigNumber3.set(configObject);
  return BigNumber3;
}
function bitFloor(n) {
  var i = n | 0;
  return n > 0 || n === i ? i : i - 1;
}
function coeffToString(a) {
  var s, z, i = 1, j = a.length, r = a[0] + "";
  for (; i < j; ) {
    s = a[i++] + "";
    z = LOG_BASE - s.length;
    for (; z--; s = "0" + s) ;
    r += s;
  }
  for (j = r.length; r.charCodeAt(--j) === 48; ) ;
  return r.slice(0, j + 1 || 1);
}
function compare(x, y) {
  var a, b, xc = x.c, yc = y.c, i = x.s, j = y.s, k = x.e, l = y.e;
  if (!i || !j) return null;
  a = xc && !xc[0];
  b = yc && !yc[0];
  if (a || b) return a ? b ? 0 : -j : i;
  if (i != j) return i;
  a = i < 0;
  b = k == l;
  if (!xc || !yc) return b ? 0 : !xc ^ a ? 1 : -1;
  if (!b) return k > l ^ a ? 1 : -1;
  j = (k = xc.length) < (l = yc.length) ? k : l;
  for (i = 0; i < j; i++) if (xc[i] != yc[i]) return xc[i] > yc[i] ^ a ? 1 : -1;
  return k == l ? 0 : k > l ^ a ? 1 : -1;
}
function intCheck(n, min, max, name) {
  if (n < min || n > max || n !== mathfloor(n)) {
    throw Error(bignumberError + (name || "Argument") + (typeof n == "number" ? n < min || n > max ? " out of range: " : " not an integer: " : " not a primitive number: ") + String(n));
  }
  return n;
}
function isArray(obj) {
  return {}.toString.call(obj) == "[object Array]";
}
function isOdd(n) {
  var k = n.c.length - 1;
  return bitFloor(n.e / LOG_BASE) == k && n.c[k] % 2 != 0;
}
function toExponential(str, e) {
  return (str.length > 1 ? str.charAt(0) + "." + str.slice(1) : str) + (e < 0 ? "e" : "e+") + e;
}
function toFixedPoint(str, e, z) {
  var len, zs;
  if (e < 0) {
    for (zs = z + "."; ++e; zs += z) ;
    str = zs + str;
  } else {
    len = str.length;
    if (++e > len) {
      for (zs = z, e -= len; --e; zs += z) ;
      str += zs;
    } else if (e < len) {
      str = str.slice(0, e) + "." + str.slice(e);
    }
  }
  return str;
}
var BigNumber, isNumeric, mathceil, mathfloor, bignumberError, BASE, LOG_BASE, MAX_SAFE_INTEGER, POWS_TEN, SQRT_BASE, MAX, bignumber_default;
var init_bignumber = __esm({
  "node_modules/bignumber.js/dist/bignumber.mjs"() {
    BigNumber = clone();
    isNumeric = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
    mathceil = Math.ceil;
    mathfloor = Math.floor;
    bignumberError = "[BigNumber Error] ";
    BASE = 1e14;
    LOG_BASE = 14;
    MAX_SAFE_INTEGER = 9007199254740991;
    POWS_TEN = [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13];
    SQRT_BASE = 1e7;
    MAX = 1e9;
    bignumber_default = BigNumber;
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/util/bignumber.js
var BigNumber2;
var init_bignumber2 = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/util/bignumber.js"() {
    init_bignumber();
    BigNumber2 = bignumber_default.clone({ STRICT: true });
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/address.js
var Address;
var init_address = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/address.js"() {
    init_uint8array_extras();
    init_strkey();
    init_xdr();
    init_claimable_balance_id_type();
    init_muxed_ed25519_account();
    init_sc_val();
    init_sc_address();
    init_muxed_contract();
    init_contract_id();
    init_claimable_balance_id();
    init_hash();
    init_pool_id();
    init_public_key();
    Address = class _Address {
      _type;
      _key;
      /**
       * @param address - a {@link StrKey} of the address value
       */
      constructor(address) {
        if (StrKey.isValidEd25519PublicKey(address)) {
          this._type = "account";
          this._key = StrKey.decodeEd25519PublicKey(address);
        } else if (StrKey.isValidContract(address)) {
          this._type = "contract";
          this._key = StrKey.decodeContract(address);
        } else if (StrKey.isValidMed25519PublicKey(address)) {
          this._type = "muxedAccount";
          this._key = StrKey.decodeMed25519PublicKey(address);
        } else if (StrKey.isValidMuxedContract(address)) {
          this._type = "muxedContract";
          this._key = StrKey.decodeMuxedContract(address);
        } else if (StrKey.isValidClaimableBalance(address)) {
          this._type = "claimableBalance";
          this._key = StrKey.decodeClaimableBalance(address);
        } else if (StrKey.isValidLiquidityPool(address)) {
          this._type = "liquidityPool";
          this._key = StrKey.decodeLiquidityPool(address);
        } else {
          throw new Error(`Unsupported address type: ${address}`);
        }
      }
      /**
       * Parses a string and returns an Address object.
       *
       * @param address - The address to parse. ex. `GB3KJPLFUYN5VL6R3GU3EGCGVCKFDSD7BEDX42HWG5BWFKB3KQGJJRMA`
       */
      static fromString(address) {
        return new _Address(address);
      }
      /**
       * Creates a new account Address object from raw bytes.
       *
       * @param buffer - The bytes of an address to parse.
       */
      static account(buffer) {
        return new _Address(StrKey.encodeEd25519PublicKey(buffer));
      }
      /**
       * Creates a new contract Address object from raw bytes.
       *
       * @param buffer - The bytes of an address to parse.
       */
      static contract(buffer) {
        return new _Address(StrKey.encodeContract(buffer));
      }
      /**
       * Creates a new claimable balance Address object from raw bytes.
       *
       * @param buffer - The bytes of a claimable balance ID to parse.
       */
      static claimableBalance(buffer) {
        return new _Address(StrKey.encodeClaimableBalance(buffer));
      }
      /**
       * Creates a new liquidity pool Address object from raw bytes.
       *
       * @param buffer - The bytes of an LP ID to parse.
       */
      static liquidityPool(buffer) {
        return new _Address(StrKey.encodeLiquidityPool(buffer));
      }
      /**
       * Creates a new muxed account Address object from raw bytes.
       *
       * @param buffer - The bytes of an address to parse.
       */
      static muxedAccount(buffer) {
        return new _Address(StrKey.encodeMed25519PublicKey(buffer));
      }
      /**
       * Creates a new muxed contract Address object from raw bytes: the 32-byte
       * contract ID followed by the 8-byte big-endian mux ID.
       *
       * @param buffer - The bytes of an address to parse.
       */
      static muxedContract(buffer) {
        return new _Address(StrKey.encodeMuxedContract(buffer));
      }
      /**
       * Convert this from an xdr.ScVal type.
       *
       * @param scVal - The xdr.ScVal type to parse
       */
      static fromScVal(scVal) {
        if (scVal.type !== "scvAddress") {
          throw new Error(`Unsupported ScVal type: ${scVal.type}`);
        }
        return _Address.fromScAddress(scVal.address);
      }
      /**
       * Convert this from an xdr.ScAddress type
       *
       * @param scAddress - The xdr.ScAddress type to parse
       */
      static fromScAddress(scAddress) {
        switch (scAddress.type) {
          case "scAddressTypeAccount":
            return _Address.account(scAddress.accountId.ed25519.toBytes());
          case "scAddressTypeContract":
            return _Address.contract(scAddress.contractId.value);
          case "scAddressTypeMuxedAccount": {
            const muxed = scAddress.value;
            const raw = concatUint8Arrays([
              muxed.ed25519.toBytes(),
              MuxedEd25519Account.schema.encode(muxed.toXdrObject()).subarray(0, 8)
            ]);
            return _Address.muxedAccount(raw);
          }
          case "scAddressTypeClaimableBalance": {
            const cbi = scAddress.value;
            return _Address.claimableBalance(
              concatUint8Arrays([
                Uint8Array.of(
                  ClaimableBalanceIdType.claimableBalanceIdTypeV0.value
                ),
                cbi.v0.value
              ])
            );
          }
          case "scAddressTypeLiquidityPool":
            return _Address.liquidityPool(scAddress.value.toBytes());
          case "scAddressTypeMuxedContract": {
            const muxed = scAddress.value;
            return _Address.muxedContract(
              packMuxedContract(muxed.contractId.value, muxed.id)
            );
          }
          default:
            throw new Error("Unsupported address type");
        }
      }
      /**
       * Serialize an address to string.
       */
      toString() {
        switch (this._type) {
          case "account":
            return StrKey.encodeEd25519PublicKey(this._key);
          case "contract":
            return StrKey.encodeContract(this._key);
          case "claimableBalance":
            return StrKey.encodeClaimableBalance(this._key);
          case "liquidityPool":
            return StrKey.encodeLiquidityPool(this._key);
          case "muxedAccount":
            return StrKey.encodeMed25519PublicKey(this._key);
          case "muxedContract":
            return StrKey.encodeMuxedContract(this._key);
          default:
            throw new Error("Unsupported address type");
        }
      }
      /**
       * Convert this Address to an xdr.ScVal type.
       */
      toScVal() {
        return ScVal.scvAddress(this.toScAddress());
      }
      /**
       * Convert this Address to an xdr.ScAddress type.
       */
      toScAddress() {
        switch (this._type) {
          case "account":
            return ScAddress.scAddressTypeAccount(
              PublicKey.publicKeyTypeEd25519(this._key)
            );
          case "contract":
            return ScAddress.scAddressTypeContract(new ContractId(this._key));
          case "liquidityPool":
            return ScAddress.scAddressTypeLiquidityPool(new PoolId(this._key));
          case "claimableBalance":
            return ScAddress.scAddressTypeClaimableBalance(
              new ClaimableBalanceIdV0(new Hash(this._key.subarray(1)))
            );
          case "muxedAccount":
            return ScAddress.scAddressTypeMuxedAccount(
              new MuxedEd25519Account({
                ed25519: this._key.subarray(0, 32),
                id: Uint64.fromXdr(this._key.subarray(32, 40), "raw")
              })
            );
          case "muxedContract": {
            const { contractId, id } = unpackMuxedContract(this._key);
            return ScAddress.scAddressTypeMuxedContract(
              new MuxedContract({ id, contractId: new ContractId(contractId) })
            );
          }
          default:
            throw new Error("Unsupported address type");
        }
      }
      /**
       * Return the raw public key bytes for this address.
       */
      toBuffer() {
        return this._key;
      }
      /**
       * Return the type of this address.
       */
      get type() {
        return this._type;
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/account.js
var Account;
var init_account = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/account.js"() {
    init_bignumber2();
    init_strkey();
    Account = class {
      _accountId;
      sequence;
      /**
       * @param accountId - ID of the account (ex.
       *     `GB3KJPLFUYN5VL6R3GU3EGCGVCKFDSD7BEDX42HWG5BWFKB3KQGJJRMA`). If you
       *     provide a muxed account address, this will throw; use {@link
       *     MuxedAccount} instead.
       * @param sequence - current sequence number of the account
       */
      constructor(accountId, sequence) {
        if (StrKey.isValidMed25519PublicKey(accountId)) {
          throw new Error("accountId is an M-address; use MuxedAccount instead");
        }
        if (!StrKey.isValidEd25519PublicKey(accountId)) {
          throw new Error("accountId is invalid");
        }
        if (!(typeof sequence === "string")) {
          throw new Error("sequence must be of type string");
        }
        let parsed;
        try {
          parsed = new BigNumber2(sequence);
        } catch {
          throw new Error("sequence is not a valid number");
        }
        if (parsed.isNaN()) {
          throw new Error("sequence is not a valid number");
        }
        this._accountId = accountId;
        this.sequence = parsed;
      }
      /**
       * Returns Stellar account ID, ex.
       * `GB3KJPLFUYN5VL6R3GU3EGCGVCKFDSD7BEDX42HWG5BWFKB3KQGJJRMA`.
       */
      accountId() {
        return this._accountId;
      }
      /**
       * Returns sequence number for the account as a string
       */
      sequenceNumber() {
        return this.sequence.toString();
      }
      /**
       * Increments sequence number in this object by one.
       */
      incrementSequenceNumber() {
        this.sequence = this.sequence.plus(1);
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/muxed_account.js
var MuxedAccount2;
var init_muxed_account2 = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/muxed_account.js"() {
    init_account();
    init_strkey();
    init_decode_encode_muxed_account();
    MuxedAccount2 = class _MuxedAccount {
      account;
      _muxedXdr;
      _mAddress;
      _id;
      /**
       * @param baseAccount - the {@link Account} instance representing the
       *     underlying G... address
       * @param id - the ID of the muxed account, as a uint64 in decimal digits.
       *     Leading zeros are removed. At most 22 digits.
       */
      constructor(baseAccount, id) {
        const accountId = baseAccount.accountId();
        if (!StrKey.isValidEd25519PublicKey(accountId)) {
          throw new Error("accountId is invalid");
        }
        const canonicalId = canonicalUint64Id(id);
        this.account = baseAccount;
        this._muxedXdr = encodeMuxedAccount(accountId, canonicalId);
        this._mAddress = encodeMuxedAccountToAddress(this._muxedXdr);
        this._id = canonicalId;
      }
      /**
       * Parses an M-address into a MuxedAccount object.
       *
       * @param  mAddress    - an M-address to transform
       * @param  sequenceNum - the sequence number of the underlying {@link
       *     Account}, to use for the underlying base account {@link
       *     MuxedAccount.baseAccount}. If you're using the SDK, you can use
       *     `server.loadAccount` to fetch this if you don't know it.
       */
      static fromAddress(mAddress, sequenceNum) {
        const muxedAccount = decodeAddressToMuxedAccount(mAddress);
        const gAddress = extractBaseAddress(mAddress);
        if (muxedAccount.type !== "keyTypeMuxedEd25519") {
          throw new Error("accountId is invalid");
        }
        const id = muxedAccount.value.id.toString();
        return new _MuxedAccount(new Account(gAddress, sequenceNum), id);
      }
      /**
       * Returns the underlying account object shared among all muxed
       * accounts with this Stellar address.
       */
      baseAccount() {
        return this.account;
      }
      /**
       * Returns the M-address representing this account's (G-address, ID).
       */
      accountId() {
        return this._mAddress;
      }
      /**
       * Returns the uint64 ID of this muxed account as a string.
       */
      id() {
        return this._id;
      }
      /**
       * Updates the muxed account's ID, regenerating the M-address accordingly.
       *
       * @param id - the new muxed account ID, as a uint64 in decimal digits.
       *     Leading zeros are removed. At most 22 digits.
       */
      setId(id) {
        const canonicalId = canonicalUint64Id(id);
        this._muxedXdr = encodeMuxedAccount(this.account.accountId(), canonicalId);
        this._mAddress = encodeMuxedAccountToAddress(this._muxedXdr);
        this._id = canonicalId;
        return this;
      }
      /**
       * Returns the stringified sequence number for the underlying account.
       */
      sequenceNumber() {
        return this.account.sequenceNumber();
      }
      /**
       * Increments the underlying account's sequence number by one.
       */
      incrementSequenceNumber() {
        this.account.incrementSequenceNumber();
      }
      /**
       * Returns the XDR object representing this muxed account's
       * G-address and uint64 ID.
       */
      toXdrObject() {
        return this._muxedXdr;
      }
      /**
       * @deprecated Use {@link toXdrObject} instead.
       * Deprecated in version v17.0.0
       */
      toXDRObject() {
        return this.toXdrObject();
      }
      /**
       * Checks whether two muxed accounts are equal by comparing their M-addresses.
       *
       * @param otherMuxedAccount - the MuxedAccount to compare against
       */
      equals(otherMuxedAccount) {
        return this.accountId() === otherMuxedAccount.accountId();
      }
    };
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/base/scval.js
var init_scval = __esm({
  "node_modules/@stellar/stellar-sdk/lib/esm/base/scval.js"() {
  }
});

// node_modules/@stellar/stellar-sdk/lib/esm/index.js
init_muxed_account2();
init_strkey();
init_decode_encode_muxed_account();
init_address();
init_scval();

// src/addresses.js
function classify(address) {
  if (StrKey.isValidEd25519PublicKey(address)) return "G";
  if (StrKey.isValidMed25519PublicKey(address)) return "M";
  if (StrKey.isValidContract(address)) return "C";
  if (StrKey.isValidMuxedContract(address)) return "W";
  return "unknown";
}
function baseAddress(address) {
  const kind = classify(address);
  if (kind === "M" || kind === "W") return extractBaseAddress(address);
  return address;
}
function muxId(address) {
  const kind = classify(address);
  if (kind === "M") return MuxedAccount2.fromAddress(address, "0").id();
  if (kind === "W") {
    const raw = StrKey.decodeMuxedContract(address);
    return new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getBigUint64(32).toString();
  }
  return null;
}
function parseWithSdk(address) {
  const parsed = new Address(address);
  return { text: parsed.toString(), type: parsed.type };
}

// src/route.js
function route(address) {
  const kind = classify(address);
  if (kind === "unknown") {
    return {
      address,
      kind,
      ok: false,
      classic_payment: false,
      sac_transfer: false,
      send_with: null,
      reason: "Not a G, M, C, or W address."
    };
  }
  const parsed = parseWithSdk(address);
  const base = baseAddress(address);
  const id = muxId(address);
  if (kind === "G" || kind === "M") {
    return {
      address,
      kind,
      sdk_type: parsed.type,
      base,
      mux_id: id,
      ok: true,
      classic_payment: true,
      sac_transfer: true,
      send_with: "classic_payment_or_sac_transfer",
      reason: kind === "G" ? "Classic account. Payment or SAC transfer both work." : "Muxed account. Payment or SAC transfer both work. Credit the base G account and keep the mux id."
    };
  }
  return {
    address,
    kind,
    sdk_type: parsed.type,
    base,
    mux_id: id,
    ok: true,
    classic_payment: false,
    sac_transfer: true,
    send_with: "sac_transfer",
    reason: kind === "C" ? "Contract account. Classic Payment rejects C. Use SAC transfer." : "Muxed contract address. Classic Payment rejects W. Use SAC transfer to the W address. The balance lands on the base C address and the event carries to_muxed_id."
  };
}
export {
  route
};
