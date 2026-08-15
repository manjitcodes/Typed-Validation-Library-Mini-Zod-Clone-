export type ValidationResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      errors: string[];
    };

export interface Schema<T> {
  validate(input: unknown): ValidationResult<T>;
}

export function string(): Schema<string> {
  return {
    validate(input: unknown): ValidationResult<string> {
      if (typeof input === "string") {
        return {
          success: true,
          data: input,
        };
      }

      return {
        success: false,
        errors: [`Expected string, got ${typeof input}`],
      };
    },
  };
}

export function number(): Schema<number> {
  return {
    validate(input: unknown): ValidationResult<number> {
      if (typeof input === "number" && !Number.isNaN(input)) {
        return {
          success: true,
          data: input,
        };
      }

      return {
        success: false,
        errors: [`Expected number, got ${typeof input}`],
      };
    },
  };
}

/*
 * Converts:
 *
 * {
 *   name: Schema<string>,
 *   age: Schema<number>
 * }
 *
 * into:
 *
 * {
 *   name: string,
 *   age: number
 * }
 */
export type InferShape<S> = {
  [K in keyof S]: S[K] extends Schema<infer T> ? T : never;
};

export function object<S extends Record<string, Schema<any>>>(
  shape: S
): Schema<InferShape<S>> {
  return {
    validate(input: unknown): ValidationResult<InferShape<S>> {
      // Check whether the top-level input is an object.
      if (typeof input !== "object" || input === null) {
        return {
          success: false,
          errors: [`Expected object, got ${typeof input}`],
        };
      }

      const errors: string[] = [];
      const data: Partial<InferShape<S>> = {};

      // Validate every field in the schema.
      for (const key of Object.keys(shape) as Array<keyof S>) {
        const schema = shape[key];
        const value = (input as Record<string, unknown>)[key as string];

        const result = schema.validate(value);

        if (result.success) {
          data[key] = result.data as InferShape<S>[typeof key];
        } else {
          // Add the field name to every error.
          for (const error of result.errors) {
            errors.push(`${String(key)}: ${error}`);
          }
        }
      }

      // If one or more fields failed, return every error.
      if (errors.length > 0) {
        return {
          success: false,
          errors,
        };
      }

      // At this point every field has been validated successfully.
      return {
        success: true,
        data: data as InferShape<S>,
      };
    },
  };
}