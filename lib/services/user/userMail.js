"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sendMailOnUserCreated = (data) => {
    // Email sending disabled for development
    console.log(`[Dev] User creation email would be sent to ${data.email}`);
    // return new Mailer().sendMail({
    // 	to : data.email,
    // 	from : email.defaultFrom || "hasmat@techuz.com",
    // 	template : "userCreated",
    // 	data : data,
    // 	subject : "Cashflow Management : Welcome to Cashflow Management",
    // });
    return Promise.resolve();
};
const sendPasswordResetEmail = (data) => {
    // Email sending disabled for development
    console.log(`[Dev] Password reset email would be sent to ${data.email}: ${data.link}`);
    // return new Mailer().sendMail({
    // 	to : data.email,
    // 	from : email.defaultFrom || "hasmat@techuz.com",
    // 	template : "resetPassword", // Ensure this template exists in your mailer templates
    // 	data : data,
    // 	subject : "Cashflow Management : Reset Your Password",
    // });
    return Promise.resolve();
};
const sendVerificationEmail = (data) => {
    // Email sending disabled for development
    console.log(`[Dev] Verification email would be sent to ${data.email} with code: ${data.code}`);
    // return new Mailer().sendMail({
    // 	to : data.email,
    // 	from : email.defaultFrom || "hasmat@techuz.com",
    // 	template : "verificationCode", // Ensure this template exists
    // 	data : data,
    // 	subject : "Cashflow Management : Verify Your Account",
    // });
    return Promise.resolve();
};
exports.default = {
    sendMailOnUserCreated,
    sendPasswordResetEmail,
    sendVerificationEmail,
};
