
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import {

    hashPassword,

    verifyPassword,

} from "../modules/auth/auth.password.js";

import {

    generateAccessToken,

    verifyAccessToken,

    generateRefreshToken,

    hashRefreshToken,

    getRefreshTokenExpiry,

} from "../modules/auth/auth.tokens.js";

import {

    registerSchema,

    loginSchema,

} from "../modules/auth/auth.schema.js";


const main = async () => {

    console.log(
        "\nTesting authentication foundation...\n"
    );


    // Test 1: Password hashing

    const password = "QueryLens@Test123";

    const passwordHash =
        await hashPassword(password);

    assert.notEqual(passwordHash, password);

    assert.equal(

        await verifyPassword(
            passwordHash,
            password
        ),

        true

    );

    assert.equal(

        await verifyPassword(
            passwordHash,
            "IncorrectPassword"
        ),

        false

    );

    const secondHash =
        await hashPassword(password);

    assert.notEqual(passwordHash, secondHash);

    console.log(
        "PASS: Password hashing and verification"
    );


    // Test 2: Access tokens

    const userId = randomUUID();

    const sessionId = randomUUID();

    const accessToken = generateAccessToken(
        userId,
        sessionId
    );

    const payload =
        verifyAccessToken(accessToken);

    assert.equal(payload.sub, userId);

    assert.equal(payload.sid, sessionId);

    assert.equal(payload.type, "access");

    console.log(
        "PASS: JWT generation and verification"
    );


    // Test 3: Invalid access token

    assert.throws(() => {

        verifyAccessToken("invalid-token");

    });

    console.log(
        "PASS: Invalid JWT rejected"
    );


    // Test 4: Refresh token

    const refreshToken =
        generateRefreshToken();

    const refreshTokenHash =
        hashRefreshToken(refreshToken);

    assert.equal(refreshToken.length, 64);

    assert.equal(refreshTokenHash.length, 64);

    assert.notEqual(
        refreshToken,
        refreshTokenHash
    );

    assert.equal(

        hashRefreshToken(refreshToken),

        refreshTokenHash

    );

    assert.notEqual(

        generateRefreshToken(),

        refreshToken

    );

    console.log(
        "PASS: Refresh token generation and hashing"
    );


    // Test 5: Expiry

    const expiresAt =
        getRefreshTokenExpiry();

    assert.ok(
        expiresAt.getTime() > Date.now()
    );

    console.log(
        "PASS: Refresh token expiry"
    );


    // Test 6: Registration validation

    const registration =
        registerSchema.parse({

            name: "QueryLens User",

            email: " TEST@EXAMPLE.COM ",

            password,

        });

    assert.equal(
        registration.email,
        "test@example.com"
    );

    assert.equal(

        registerSchema.safeParse({

            name: "Test User",

            email: "invalid-email",

            password: "123",

        }).success,

        false

    );

    console.log(
        "PASS: Registration validation"
    );


    // Test 7: Login validation

    assert.equal(

        loginSchema.safeParse({

            email: "test@example.com",

            password,

        }).success,

        true

    );

    console.log(
        "PASS: Login validation"
    );


    console.log(
        "\nAll authentication foundation tests passed."
    );

};


main().catch((error) => {

    console.error(
        "Authentication foundation test failed:",
        error
    );

    process.exitCode = 1;

});
