type ValidationRule = (value: string, fieldName: string) => null | string;

const validateRules: Record<string, ValidationRule> = {
  maxLength: (value: string, fieldName: string) => {
    if (value.match(/^.{0,64}$/)) return null;
    return `${fieldName} must not exceed 64 characters`;
  },
  minLength: (value: string, fieldName: string) => {
    if (value.match(/^.{8,}$/)) return null;
    return `${fieldName} must contain at least 8 characters`;
  },
  includeOneLowercase: (value: string, fieldName: string) => {
    if (/[a-z]/.test(value)) return null;
    return `${fieldName} must contain at least one lowercase letter`;
  },
  includeOneUppercase: (value: string, fieldName: string) => {
    if (/[A-Z]/.test(value)) return null;
    return `${fieldName} must contain at least one uppercase letter`;
  },
  emailRule: (value: string, fieldName: string = 'Email') => {
    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)) return null;
    return `${fieldName} is not valid`;
  },
};

const validateMap = {
  email: [validateRules.emailRule],
  password: [validateRules.includeOneLowercase, validateRules.includeOneUppercase, validateRules.minLength, validateRules.maxLength],
  username: [validateRules.minLength, validateRules.maxLength],
} satisfies Record<string, ValidationRule[]>;

export const validateForm = <T extends { [K in keyof T]: string }>(formData: T) => {
  let errorsMap: Partial<Record<keyof T, string[]>> = {};
  const keys = Object.keys(formData) as (keyof T)[];

  for (const key of keys) {
    const validators = validateMap[key as keyof typeof validateMap];
    const validatorResult = validators.map(validate => validate(formData[key], String(key)));
    const errors = validatorResult.filter(item => item !== null);

    if (errors.length) {
      errorsMap[key] = errors;
    }
  }

  return errorsMap;
};
