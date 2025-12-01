import nodemailer from "nodemailer";
import Bluebird from "bluebird";
import Mustache from "mustache";
import fs from "fs";

import { email } from "../config";
import { templates } from "./templates";
import { MailValidator } from "./MailValidator";

type dummy = {
	from: string;
	cc?: string;
	to: string;
	subject: string;
	data: object;
	template: string;
};

type EmailType = {
	host: string;
	port: number;
	secure: boolean;
	auth: {
		user: string;
		pass: string;
	};
    
};

type EmailTemplates = {
	[key: string]: {
		subject: string;
		template: string;
	};
};

const emailData: EmailType = {
	host : process.env.MAIL_HOST ?? "",
	port : parseInt(process.env.MAIL_PORT ?? ""),
	secure : false,
	auth : {
		user : process.env.MAIL_USERNAME ?? "",
		pass : process.env.MAIL_PASSWORD ?? "",
	},
};
class Mailer extends MailValidator {
	transporter;

	constructor() {
		super();
		this.transporter = nodemailer.createTransport(emailData);
	}

	sendMail(options: dummy) {
		return new Bluebird((res, rej) => {
			if (options.template) {
				const allTemplates: EmailTemplates = { ...templates };
				const template = allTemplates[options.template];
				if (typeof template === "undefined") {
					rej(new Error("Wrong template name"));
					return;
				} else {
					fs.readFile(template.template, "utf8", (err, context) => {
						if (err) {
							rej(err);
						}
						const html = Mustache.render(context, options.data);
						const templateSubject = Mustache.render(options.subject, options.data);
						const mailingObject = {
							from : options.from || email.defaultFrom,
							to : options.to,
							subject : options.subject || templateSubject || "Test",
							html,
						};

						if (options.cc) {
							Object.assign(mailingObject, { cc: options.cc });
						}

						this.validateTemplate(mailingObject, rej, () => {
							this.send(mailingObject, res, rej);
						});
					});
				}
			} else {
				this.validateRaw(options, rej, () => {
					this.send(options, res, rej);
				});
			}
		});
	}

	send(options: object, res: (data: unknown) => void, rej: (data: unknown) => void) {
		this.transporter.sendMail(options, (err, info) => {
			if (err) {
				rej(err);
			} else {
				res(info);
			}
		});
	}
}

export default Mailer;
