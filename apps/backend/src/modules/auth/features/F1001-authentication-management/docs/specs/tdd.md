# F1001: Authentication Management (TDD)

## Database Schema

The database schema defines the tables, fields, constraints and relationships required for Authentication Management and Profile Management.

### 1\. Users Table (users)

Stores account information, password hashes and email verification status.

| Field | Data Type | Nullable | Default | Constraints | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | UUID | No | Generated UUID | Primary Key | Unique user identifier. |
| email | VARCHAR(254) | No | None | Unique | Registered email address. |
| pass\_hash | TEXT | No | None | None | Hashed password. |
| is\_email\_verified | BOOLEAN | No | false | None | Email verification status. |
| email\_verified\_at | TIMESTAMPTZ | Yes | NULL | None | Email verification timestamp. |
| created\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Account creation timestamp. |
| updated\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Last account modification timestamp. |

### 2\. Profiles Table (profiles)

Stores personal information associated with a user account.

| Field | Data Type | Nullable | Default | Constraints | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| user\_id | UUID | No | None | Primary Key, Foreign Key | References users.id. |
| name | VARCHAR(100) | No | None | None | User's name. |
| bio | VARCHAR(500) | Yes | NULL | None | User's personal description. |
| created\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Profile creation timestamp. |
| updated\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Last profile modification timestamp. |

### 3\. Email Verification Table (email\_verification)

Stores email verification tokens, their status and expiration information.

| Field | Data Type | Nullable | Default | Constraints | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | UUID | No | Generated UUID | Primary Key | Unique verification record identifier. |
| user\_id | UUID | No | None | Foreign Key, Unique | References users.id. |
| token\_hash | TEXT | No | None | Unique | Hashed verification token. |
| status | ENUM | No | VALID | None | Verification token status. |
| created\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Token generation timestamp. |
| expires\_at | TIMESTAMPTZ | No | None | None | Token expiration timestamp. |

#### 3.1 Email Verification Status Enum

| Value | Description |
| :---- | :---- |
| VALID | Token is eligible for verification if it has not expired and the account remains unverified. |
| FAILED | Token is invalid because the email provider failed to accept the verification email. |

### 4\. Sessions Table (sessions)

Stores authenticated user sessions, session token hashes, CSRF token hashes and session expiration information.

| Field | Data Type | Nullable | Default | Constraints | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | UUID | No | Generated UUID | Primary Key | Unique session identifier. |
| user\_id | UUID | No | None | Foreign Key | References users.id. |
| current\_token\_hash | TEXT | No | None | Unique | Hash of the current session token. |
| previous\_token\_hash | TEXT | Yes | NULL | None | Hash of the previous session token. |
| previous\_token\_valid\_until | TIMESTAMPTZ | Yes | NULL | None | End of the previous token's grace period. |
| created\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Session creation timestamp. |
| last\_activity\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Most recent session activity timestamp. |
| idle\_expires\_at | TIMESTAMPTZ | No | None | None | Expiration timestamp due to inactivity. |
| absolute\_expires\_at | TIMESTAMPTZ | No | None | None | Maximum session expiration timestamp. |
| csrf\_token\_hash | TEXT | No | None | None | Hash of the CSRF token. |
| last\_rotated\_at | TIMESTAMPTZ | No | CURRENT\_TIMESTAMP | None | Last session token rotation timestamp. |
| revoked\_at | TIMESTAMPTZ | Yes | NULL | None | Session revocation timestamp. |

### 5\. Database Relationships

| Parent Table | Child Table | Relationship | Foreign Key |
| :---- | :---- | :---- | :---- |
| users | profiles | One-to-One | profiles.user\_id |
| users | email\_verification | One-to-Zero-or-One | email\_verification.user\_id |
| users | sessions | One-to-Many | sessions.user\_id |

## 1\. Registration API

Registers a new user or updates an existing unverified account and sends a verification email.

### Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/register |
| Authentication Required | No |
| Content-Type | application/json |

### Request Body

{  
  "name": "Ashik",  
  "email": "ashik@example.com",  
  "password": "Ashik@123"  
}

### 

### Request Validation

| Field | Type | Required | Validation | Error Message |
| :---- | :---- | :---- | :---- | :---- |
| name | string | Yes | 2 to 100 characters after trimming leading and trailing whitespace. | Enter a name between 2 and 100 characters. |
| email | string | Yes | Valid email format, maximum 254 characters. | Enter a valid email address. |
| password | string | Yes | 8 to 64 characters, including at least one uppercase letter, one lowercase letter, one number and one special character. | Password does not meet the requirements. |

### Success Response

**201 Created**

{  
  "success": true,  
  "message": "Registration successful. Please check your email to verify your account."  
}

### Error Responses

| HTTP Status | Condition | Error Message |
| :---- | :---- | :---- |
| 400 Bad Request | Request validation fails | Validation failed. |
| 409 Conflict | Email address is already verified | An account with this email already exists. |
| 429 Too Many Requests | Registration rate limit exceeded | Too many requests. Please try again later. |
| 503 Service Unavailable | Verification email sending fails | Unable to send verification email. Please request another one. |
| 500 Internal Server Error | Unexpected server error | Something went wrong. Please try again. |

### Error Response Examples

**400 Bad Request**

{  
  "success": false,  
  "message": "Validation failed.",  
  "errors": \[  
    {  
      "field": "email",  
      "message": "Enter a valid email address."  
    },  
    {  
      "field": "password",  
      "message": "Password must contain at least 8 characters."  
    }  
  \]  
}

**409 Conflict**

{  
  "success": false,  
  "message": "An account with this email already exists."  
}

**429 Too Many Requests**

{  
  "success": false,  
  "message": "Too many requests. Please try again later."  
}

**503 Service Unavailable**

{  
  "success": false,  
  "message": "Unable to send verification email. Please request another one."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again."  
}

### Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| users | SELECT, INSERT, UPDATE | Check account existence, create a new unverified account or update the existing unverified account's password. |
| profiles | INSERT, UPDATE | Create a profile for a new user or update the existing unverified user's name. |
| email\_verification | INSERT, UPDATE | Store the new verification token, replace any previous token and update its status if email sending fails. |

## 2\. Email Verification API

Verifies a user's email address using the verification token received through email.

### Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/verify-email |
| Authentication Required | No |
| Content-Type | application/json |

### Request Body

{  
  "token": "example-verification-token"  
}

### Request Validation

| Field | Type | Required | Validation | Error Message |
| :---- | :---- | :---- | :---- | :---- |
| token | string | Yes | Non-empty string. | Verification token is required. |

### Success Response

**200 OK**

{  
  "success": true,  
  "message": "Email verified successfully. Please sign in."  
}

### Error Responses

| HTTP Status | Condition | Error Message |
| :---- | :---- | :---- |
| 400 Bad Request | Token is missing or has an invalid input type | Validation failed. |
| 400 Bad Request | Token is invalid, expired, replaced, failed or already used | Invalid or expired verification link. Please request a new one. |
| 500 Internal Server Error | Unexpected server error | Something went wrong. Please try again. |

### Error Response Examples

**400 Bad Request (Validation Failure)**

{  
  "success": false,  
  "message": "Validation failed.",  
  "errors": \[  
    {  
      "field": "token",  
      "message": "A verification token is required."  
    }  
  \]  
}

**400 Bad Request (Invalid or Expired Token)**

{  
  "success": false,  
  "message": "Invalid or expired verification link. Please request a new one."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again."  
}

### Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| email\_verification | SELECT, UPDATE | Retrieve the verification token record and mark it as used after successful verification. |
| users | UPDATE | Set is\_email\_verified to true and record the email\_verified\_at timestamp. |

## 3\. Resend Verification Email API

Sends a new verification email to an existing unverified account, subject to a 60-second waiting period between requests.

### Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/resend-verification |
| Authentication Required | No |
| Content-Type | application/json |

### Request Body

{  
  "email": "ashik@example.com"  
}

### Request ValidationSuccess Response

**201 Created**

{  
  "success": true,  
  "message": "If your account is eligible, a verification email will be sent."  
}

The same success response must be returned if the account does not exist or the email address is already verified, without sending an email.

### Error Responses

| HTTP Status | Condition | Error Message |
| :---- | :---- | :---- |
| 400 Bad Request | Request validation fails | Validation failed. |
| 429 Too Many Requests | Rate limit exceeded or 60-second cooldown has not elapsed | Too many requests. Please try again later. |
| 503 Service Unavailable | Verification email sending fails | Unable to send verification email. Please try again later. |
| 500 Internal Server Error | Unexpected server error | Something went wrong. Please try again. |

### Error Response Examples

**400 Bad Request**

{  
  "success": false,  
  "message": "Validation failed.",  
  "errors": \[  
    {  
      "field": "email",  
      "message": "Enter a valid email address."  
    }  
  \]  
}

**429 Too Many Requests**

{  
  "success": false,  
  "message": "Too many requests. Please try again later."  
}

**503 Service Unavailable**

{  
  "success": false,  
  "message": "Unable to send verification email. Please try again later."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again."  
}

### Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| users | SELECT | Check whether the account exists and its email address remains unverified. |
| email\_verification | SELECT, INSERT, UPDATE | Check the cooldown period, store a new verification token valid for 30 minutes, replace the previous token and update its status if email sending fails. |

## 4\. Sign In API

Allows a user with a verified email address to sign in and access their account.

### 4.1 Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/login |
| Authentication Required | No |
| Content-Type | application/json |

### 4.2 Request Body

{  
  "email": "[ashik@example.com](mailto:ashik@example.com)",  
  "password": "Ashik@123"  
}

### 4.3 Request Validation

### 

| Field | Type | Required | Validation | Error Message |
| :---- | :---- | :---- | :---- | :---- |
| email | string | Yes | Valid email format, maximum 254 characters. | Enter a valid email address. |
| password | string | Yes | Non-empty string. | Password is required. |

### 4.4 Success Response

**200 OK**

{  
  "success": true,  
  "message": "Sign in successful."  
}

The system creates a new authenticated session and sets the session and CSRF cookies. Existing active sessions remain unaffected.

### 4.5 Error Responses

| Status Code | Condition |
| :---- | :---- |
| 400 Bad Request | Missing or invalid input. |
| 401 Unauthorized | Incorrect email or password. |
| 403 Forbidden | Email address is not verified. |
| 429 Too Many Requests | Sign in attempt limit exceeded. |
| 500 Internal Server Error | An unexpected error occurs. |

**400 Bad Request**

{  
  "success": false,  
  "message": "Validation failed.",  
  "errors": \[  
    {  
      "field": "email",  
      "message": "Please provide a valid email address."  
    }  
  \]  
}

**401 Unauthorized**

{  
  "success": false,  
  "message": "Invalid email or password."  
}

**403 Forbidden**

{  
  "success": false,  
  "message": "Please verify your email address before signing in."  
}

**429 Too Many Requests**

{  
  "success": false,  
  "message": "Too many sign in attempts. Please try again later."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again later."  
}

### 4.6 Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| users | SELECT | Retrieve the account, validate the password and check email verification status. |
| sessions | INSERT | Create a new session with the required session information, token hashes and expiration times. |

## 5\. Sign Out API

Allows an authenticated user to sign out of their current session without affecting other active sessions.

### 5.1 Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/logout |
| Authentication Required | Yes |
| CSRF Protection Required | Yes |

### 5.2 Request Headers

| Header | Required | Description |
| :---- | :---- | :---- |
| Cookie | Yes | Contains the session token, automatically sent by the browser. |
| X-CSRF-Token | Yes | Contains the CSRF token, explicitly sent by the frontend. |

### 5.3 Request Body

No request body is required.

### 5.4 Request Validation

| Field | Validation |
| :---- | :---- |
| Session token | Required. Must reference a valid and active session. |
| CSRF token | Required. Must match the CSRF token associated with the current session. |

### 5.5 Success Response

**200 OK**

{  
  "success": true,  
  "message": "Sign out successful."  
}

The system must invalidate the current session and clear the session and CSRF cookies.

Other active sessions associated with the account must remain unaffected.

### 5.6 Error Responses

| Status Code | Condition |
| :---- | :---- |
| 401 Unauthorized | Missing, invalid, expired or revoked session. |
| 403 Forbidden | Missing or invalid CSRF token. |
| 500 Internal Server Error | An unexpected system error occurs. |

**401 Unauthorized**

{  
  "success": false,  
  "message": "You are not signed in."  
}

**403 Forbidden**

{  
  "success": false,  
  "message": "Invalid or missing CSRF token."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again later."  
}

### 5.7 Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| sessions | SELECT | Retrieve and validate the current session and CSRF token. |
| sessions | UPDATE | Set revoked\_at to the current timestamp for the current session only. |

## 6\. Sign Out of All Sessions API

Allows an authenticated user to sign out of their account from all devices, including their current device.

### 6.1 Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | POST |
| Endpoint | /api/auth/logout-all |
| Authentication Required | Yes |
| CSRF Protection Required | Yes |

### 6.2 Request Headers

| Header | Required | Description |
| :---- | :---- | :---- |
| Cookie | Yes | Contains the session token, automatically sent by the browser. |
| X-CSRF-Token | Yes | Contains the CSRF token, explicitly sent by the frontend. |

### 6.3 Request Body

No request body is required.

### 6.4 Request Validation

| Field | Validation |
| :---- | :---- |
| Session token | Required. Must reference a valid and active session. |
| CSRF token | Required. Must match the CSRF token associated with the current session. |

### 6.5 Success Response

**200 OK**

{  
  "success": true,  
  "message": "Successfully signed out of all sessions."  
}

The system must invalidate all active sessions associated with the authenticated user, including the current session.

The session and CSRF cookies must be cleared from the current device.

Sessions belonging to other users must remain unaffected.

### 6.6 Error Responses

| Status Code | Condition |
| :---- | :---- |
| 401 Unauthorized | Missing, invalid, expired or revoked session. |
| 403 Forbidden | Missing or invalid CSRF token. |
| 500 Internal Server Error | An unexpected system error occurs. |

**401 Unauthorized**

{  
  "success": false,  
  "message": "You are not signed in."  
}

**403 Forbidden**

{  
  "success": false,  
  "message": "Invalid or missing CSRF token."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again later."  
}

### 6.7 Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| sessions | SELECT | Validate the current session and CSRF token, and identify the authenticated user. |
| sessions | UPDATE | Set revoked\_at to the current timestamp for all active sessions belonging to the authenticated user. |

# F1002: Profile Management – Technical Design Document

## 1\. View Profile API

Allows an authenticated user to retrieve their own profile information, including name, email address and bio.

### 1.1 Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | GET |
| Endpoint | /api/users/me |
| Authentication Required | Yes |
| CSRF Protection Required | No |

### 1.2 Request Headers

| Header | Required | Description |
| :---- | :---- | :---- |
| Cookie | Yes | Contains the session token, automatically sent by the browser. |

### 1.3 Request Body

No request body is required.

### 1.4 Request Validation

| Field | Validation |
| :---- | :---- |
| Session token | Required. Must reference a valid and active session. |

The user must only be allowed to retrieve their own profile information.

### 1.5 Success Response

**200 OK**

{  
  "success": true,  
  "message": "Profile retrieved successfully.",  
  "data": {  
    "id": "550e8400-e29b-41d4-a716-446655440000",  
    "name": "Ashik",  
    "email": "[ashik@example.com](mailto:ashik@example.com)",  
    "bio": "Software engineering enthusiast."  
  }  
}

If the user has not added a bio, the bio field must return null.

### 1.6 Error Responses

| Status Code | Condition |
| :---- | :---- |
| 401 Unauthorized | Missing, invalid, expired or revoked session. |
| 500 Internal Server Error | An unexpected system error occurs. |

**401 Unauthorized**

{  
  "success": false,  
  "message": "You are not signed in."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again later."  
}

### 1.7 Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| sessions | SELECT | Retrieve and validate the current session and identify the authenticated user. |
| sessions | UPDATE | Update session activity and rotate the session token when required. |
| users | SELECT | Retrieve the user's ID and email address. |
| profiles | SELECT | Retrieve the user's name and bio. |

## 2\. Update Profile API

Allows an authenticated user to update their name and bio. The registered email address cannot be changed through this API.

### 2.1 Endpoint Details

| Property | Value |
| :---- | :---- |
| Method | PATCH |
| Endpoint | /api/users/me/profile |
| Authentication Required | Yes |
| CSRF Protection Required | Yes |
| Content-Type | application/json |

### 2.2 Request Headers

| Header | Required | Description |
| :---- | :---- | :---- |
| Cookie | Yes | Contains the session token, automatically sent by the browser. |
| X-CSRF-Token | Yes | Contains the CSRF token, explicitly sent by the frontend. |

### 2.3 Request Body

{  
  "name": "Ashik",  
  "bio": "Full stack developer."  
}

### 2.4 Request Validation

| Field | Type | Required | Validation | Error Message |
| :---- | :---- | :---- | :---- | :---- |
| name | string | No | 2 to 100 characters after trimming leading and trailing whitespace, if provided. | Enter a name between 2 and 100 characters. |
| bio | string or null | No | Maximum 500 characters, if provided. | Bio must not exceed 500 characters. |

### 

At least one updatable field must be provided.

The email address and other non-updatable fields must not be accepted.

The user must only be allowed to update their own profile.

If validation fails, no profile information must be updated.

### 2.5 Success Response

**200 OK**

{  
  "success": true,  
  "message": "Profile updated successfully.",  
  "data": {  
    "id": "550e8400-e29b-41d4-a716-446655440000",  
    "name": "Ashik",  
    "email": "[ashik@example.com](mailto:ashik@example.com)",  
    "bio": "Full stack developer."  
  }  
}

Fields not provided in the request must remain unchanged.

### 2.6 Error Responses

| Status Code | Condition |
| :---- | :---- |
| 400 Bad Request | Missing updatable fields, invalid input or an attempt to update a non-updatable field. |
| 401 Unauthorized | Missing, invalid, expired or revoked session. |
| 403 Forbidden | Missing or invalid CSRF token. |
| 500 Internal Server Error | An unexpected system error occurs. |

**400 Bad Request**

{  
  "success": false,  
  "message": "Validation failed.",  
  "errors": \[  
    {  
      "field": "name",  
      "message": "Name must contain 2 to 100 characters."  
    }  
  \]  
}

**401 Unauthorized**

{  
  "success": false,  
  "message": "You are not signed in."  
}

**403 Forbidden**

{  
  "success": false,  
  "message": "Invalid or missing CSRF token."  
}

**500 Internal Server Error**

{  
  "success": false,  
  "message": "Something went wrong. Please try again later."  
}

### 2.7 Database Operations

| Table | Operation | Description |
| :---- | :---- | :---- |
| sessions | SELECT | Validate the current session and CSRF token, and identify the authenticated user. |
| sessions | UPDATE | Update session activity and rotate the session token when required. |
| profiles | UPDATE | Update the provided profile fields and updated\_at timestamp. |
| profiles | SELECT | Retrieve the updated profile information. |
| users | SELECT | Retrieve the user's ID and email address. |

