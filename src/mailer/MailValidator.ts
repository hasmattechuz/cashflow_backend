import Joi from "joi";

type errType = {
	details: details[];
};

type details = {
	message: string;
};

type dummy = {
	from: string;
	cc?: string;
	to: string;
	subject: string;
	data: object;
	template: string;
};

export class MailValidator {
	commonRequired = {
		to : Joi.alternatives().try(Joi.string(), Joi.array()).required(),
		from : Joi.string().required(),
		cc : Joi.string(),
		subject : Joi.string().required(),
	};

	validate(error: errType | undefined, rej: (data: unknown) => void, cb: (data: boolean) => void) {
		if (error) {
			rej({ message: error.details[0].message });
			return;
		}
		cb(true);
	}

	validateRaw(data: dummy, rej: (data: unknown) => void, cb: (data: boolean) => void) {
		const { error } = Joi.object({
			...this.commonRequired,
			text : Joi.string().required(),
		}).validate(data, { abortEarly: false });

		this.validate(error, rej, cb);
	}

	validateTemplate(data: object, rej: (data: unknown) => void, cb: (data: boolean) => void) {
		const { error } = Joi.object({
			...this.commonRequired,
			html : Joi.string().required(),
			data : Joi.any().optional(),
		}).validate(data, { abortEarly: false });
		this.validate(error, rej, cb);
	}
}
