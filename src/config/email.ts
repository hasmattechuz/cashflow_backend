export default {
	defaultFrom : process.env.DEFAULT_EMAIL,
	mailObject : {
		host : process.env.MAIL_HOST,
		port : process.env.MAIL_PORT,
		secure : !!process.env.MAIL_SECURE || false,
		auth : {
			user : process.env.MAIL_USERNAME,
			pass : process.env.MAIL_PASSWORD,
		},
	},
	queCronSeconds : 20,
};
