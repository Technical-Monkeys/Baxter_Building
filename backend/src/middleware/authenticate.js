import jwt from "jsonwebtoken";

const authenticate = async (req,res,next)=>{
    try {
        const token = req.cookies.token;

if(!token){
    return res.json({
        message: "No token.. Access Denied!!"
    });
}

const info = jwt.verify(token, process.env.JWT_SECRET);

req.user = info;

next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

export default authenticate;
