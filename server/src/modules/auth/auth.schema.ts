
import { z } from "zod";


const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254);


const passwordSchema = z
    .string()
    .min(
        12,
        "Password must contain at least 12 characters"
    )
    .max(
        128,
        "Password is too long"
    );


export const registerSchema = z
    .object({

        name: z
            .string()
            .trim()
            .min(2, "Name is too short")
            .max(100),

        email: emailSchema,

        password: passwordSchema,

    })
    .strict();


export const loginSchema = z
    .object({

        email: emailSchema,

        password: z
            .string()
            .min(1)
            .max(128),

    })
    .strict();
