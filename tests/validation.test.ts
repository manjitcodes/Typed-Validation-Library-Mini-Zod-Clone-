import assert from "node:assert/strict";

import { object, string, number } from "../src/schema.js";

// Test 1: Fully valid input

const userSchema = object({
  name: string(),
  age: number(),
  email: string(),
});

const validResult = userSchema.validate({
  name: "Manjit",
  age: 21,
  email: "manjit@example.com",
});

assert.equal(validResult.success, true);

if (validResult.success) {
  assert.deepEqual(validResult.data, {
    name: "Manjit",
    age: 21,
    email: "manjit@example.com",
  });

  // TypeScript should correctly understand these types:
  validResult.data.name.toUpperCase();
  validResult.data.age.toFixed(2);
  validResult.data.email.toLowerCase();
}

console.log("Test 1 passed: valid input");


// Test 2: Wrong field type

const wrongTypeResult = userSchema.validate({
  name: "Manjit",
  age: "21",
  email: "manjit@example.com",
});

assert.equal(wrongTypeResult.success, false);

if (!wrongTypeResult.success) {
  assert.equal(wrongTypeResult.errors.length, 1);

  assert.match(
    wrongTypeResult.errors[0],
    /age/
  );
}

console.log("Test 2 passed: wrong field type");


// Test 3: Missing required field

const missingFieldResult = userSchema.validate({
  name: "Manjit",
  email: "manjit@example.com",
});

assert.equal(missingFieldResult.success, false);

if (!missingFieldResult.success) {
  assert.equal(missingFieldResult.errors.length, 1);

  assert.match(
    missingFieldResult.errors[0],
    /age/
  );
}

console.log("Test 3 passed: missing field");


// Test 4: Completely wrong top-level input

const wrongTopLevelResult = userSchema.validate(
  "this is not an object"
);

assert.equal(wrongTopLevelResult.success, false);

if (!wrongTopLevelResult.success) {
  assert.equal(wrongTopLevelResult.errors.length, 1);

  assert.match(
    wrongTopLevelResult.errors[0],
    /Expected object/
  );
}

console.log("Test 4 passed: wrong top-level input");


// Test 5: Multiple invalid fields

const multipleErrorsResult = userSchema.validate({
  name: 123,
  age: "twenty-one",
  email: false,
});

assert.equal(multipleErrorsResult.success, false);

if (!multipleErrorsResult.success) {
  // All three fields should fail.
  assert.equal(multipleErrorsResult.errors.length, 3);

  assert.match(multipleErrorsResult.errors[0], /name/);
  assert.match(multipleErrorsResult.errors[1], /age/);
  assert.match(multipleErrorsResult.errors[2], /email/);
}

console.log("Test 5 passed: multiple errors");

console.log("\nAll 5 tests passed!");