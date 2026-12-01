// For checks that `check-types` makes on the types beside them. They add nothing
// when the code runs.

/** A type error unless `Value` is `true`. */
export type Assert<Value extends true> = Value;

// Writes out an object's fields, so that two ways of writing a type compare as
// the same.
type Fields<Value> = Value extends object
  ? { [Key in keyof Value]: Fields<Value[Key]> }
  : Value;

/** `true` only when the two types are the same, optional fields included. */
export type Same<A, B> =
  (<T>() => T extends Fields<A> ? 1 : 2) extends <T>() => T extends Fields<B>
    ? 1
    : 2
    ? true
    : false;
