"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const bluebird_1 = __importDefault(require("bluebird"));
const mustache_1 = __importDefault(require("mustache"));
const fs_1 = __importDefault(require("fs"));
const config_1 = require("../config");
const templates_1 = require("./templates");
const MailValidator_1 = require("./MailValidator");
const emailData = {
    host: (_a = process.env.MAIL_HOST) !== null && _a !== void 0 ? _a : "",
    port: parseInt((_b = process.env.MAIL_PORT) !== null && _b !== void 0 ? _b : ""),
    secure: false,
    auth: {
        user: (_c = process.env.MAIL_USERNAME) !== null && _c !== void 0 ? _c : "",
        pass: (_d = process.env.MAIL_PASSWORD) !== null && _d !== void 0 ? _d : "",
    },
};
class Mailer extends MailValidator_1.MailValidator {
    constructor() {
        super();
        this.transporter = nodemailer_1.default.createTransport(emailData);
    }
    sendMail(options) {
        return new bluebird_1.default((res, rej) => {
            if (options.template) {
                const allTemplates = Object.assign({}, templates_1.templates);
                const template = allTemplates[options.template];
                if (typeof template === "undefined") {
                    rej(new Error("Wrong template name"));
                    return;
                }
                else {
                    fs_1.default.readFile(template.template, "utf8", (err, context) => {
                        if (err) {
                            rej(err);
                        }
                        const html = mustache_1.default.render(context, options.data);
                        const templateSubject = mustache_1.default.render(options.subject, options.data);
                        const mailingObject = {
                            from: options.from || config_1.email.defaultFrom,
                            to: options.to,
                            subject: options.subject || templateSubject || "Test",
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
            }
            else {
                this.validateRaw(options, rej, () => {
                    this.send(options, res, rej);
                });
            }
        });
    }
    send(options, res, rej) {
        this.transporter.sendMail(options, (err, info) => {
            if (err) {
                rej(err);
            }
            else {
                res(info);
            }
        });
    }
}
exports.default = Mailer;
