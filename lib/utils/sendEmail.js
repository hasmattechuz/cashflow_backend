"use strict";
// Email functionality disabled for development
// import nodemailer from "nodemailer";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const sendEmail = (options) => __awaiter(void 0, void 0, void 0, function* () {
    // Email sending disabled for development
    console.log(`[Dev] Email would be sent to ${options.email} with subject: ${options.subject}`);
    console.log(`[Dev] Message: ${options.message}`);
    return Promise.resolve();
    // Original email sending code (disabled):
    // // 1) Create a transporter
    // const transporter = nodemailer.createTransport({
    // 	host : process.env.SMTP_HOST,
    // 	port : parseInt(process.env.SMTP_PORT || "587"),
    // 	auth : {
    // 		user : process.env.SMTP_EMAIL,
    // 		pass : process.env.SMTP_PASSWORD,
    // 	},
    // });
    // // 2) Define the email options
    // const mailOptions = {
    // 	from : `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    // 	to : options.email,
    // 	subject : options.subject,
    // 	text : options.message,
    // 	// html: You can add HTML version of the email here
    // };
    // // 3) Actually send the email
    // await transporter.sendMail(mailOptions);
});
exports.default = sendEmail;
