import jwt from "jsonwebtoken";

export default function tokenVerify(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    

    if (!token) {
        return res
            .status(401)
            .json({message: "Access Denied. No token provided."});
    }
    console.log("Token found, verifying...");

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({message: "Invalid token."});
        }
        console.log("Token verified");
        req.user = user;
        next();
    });
}
