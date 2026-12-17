import nodemailer from "nodemailer";

const getTransporter = () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
        throw new Error("SMTP email settings are not configured");
    }

    return nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: String(SMTP_PORT) === "465",
        auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
};

export const sendTeacherCredentials = async ({ email, teacherName, temporaryPassword, schoolName }) => {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM || process.env.SMTP_USER;
    const loginUrl = process.env.FRONTEND_URL || "http://localhost:5173/login";

    await transporter.sendMail({
        from,
        to: email,
        subject: `Your ${schoolName} teacher portal account`,
        text: [
            `Hello ${teacherName},`,
            "",
            `Your teacher account for ${schoolName} has been created.`,
            `Website/App login: ${loginUrl}`,
            `Email: ${email}`,
            `Temporary password: ${temporaryPassword}`,
            "",
            "Please change this password after your first login and keep it confidential.",
            "",
            "Regards,",
            schoolName
        ].join("\n")
    });
};
