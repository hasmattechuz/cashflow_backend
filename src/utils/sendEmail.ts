// Email functionality disabled for development
// import nodemailer from "nodemailer";

interface SendEmailOptions {
  email: string;
  subject: string;
  message: string;
}

const sendEmail = async (options: SendEmailOptions) => {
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
};

export default sendEmail;
