const filePath = __dirname;
const updatedFilePath = filePath.replace("/lib/", "/src/");

export const userCreated = {
	subject : "Hello {{name}}!",
    template : `${updatedFilePath}/template.html`,
};