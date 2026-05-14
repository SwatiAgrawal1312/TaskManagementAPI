module.exports = {
    ERROR_CODE: {
        INTERNAL_SERVER_ERROR: 500,
        AUTHENTICATION_ERROR: 401,
        NOT_FOUND: 404,
        DUPLICATE_RECORD: 409,
        SUCCESS: 200,
        DEPENDENT_RECORD: 999,
        BAD_REQUEST: 400,
        NOT_ALLOWED: 403,
        LENGTH_TOO_SHORT: 410

    },
    ERROR_MESSAGE: {
        500: "Internal server error",
        401: "Invalid credentials",
        404: "Record not found",
        409: "Duplicate record found!",
        200: "Operation performed successfully",
        999: "Can't be deleted, requested resource is used in other entity.",
        400: "Bad Request",
        403: "User is inactive or not allowed to perform this operation",
        410: "Length too short"
    },

    USER_TYPE: {
        PLUMBER: 1,
        DEALER: 2,
        BRAND_ADMIN: 3,
        SYSTEM_USER: 4,
        MANUFACTURER: 5,
    },

    ROLE_ID: {
        ADMIN: 1,
        DEALER: 2,
        PLUMBER: 3
    },

    TRANSACTION_OPERATIONS: { 
        START: 'start',
        COMMIT: 'commit',
        ROLLBACK: 'rollback'
    }
}
