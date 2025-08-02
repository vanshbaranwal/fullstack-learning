import User from "../model/User.model.js";
import crypto, { verify } from "crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const registerUser = async(req, res) => {
    // get data
    // validate
    // check if user already exists
    // create a user in the database
    // create a verification token
    // save token in database
    // send token as email to the user
    // send success status to user
    const {name, email, password} = req.body||{};
    if(!name || !email || !password){
        return res.status(400).json({
            message: "all fields are required",
        });
    }

    try {
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({
                message: "user already exists.",
            })
        }

        const user = await User.create({
            name,
            email,
            password
        })
        console.log("user : ",user);

        if(!user){
            return res.status(400).json({
                message: "user not registered.",
            })
        }

        const token = crypto.randomBytes(32).toString("hex");
        console.log("token : ",token);
        user.verificationToken = token
        await user.save()

        // send email
        const transporter = nodemailer.createTransport({
            host: process.env.MAILTRAP_HOST,
            port: process.env.MAILTRAP_PORT,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.MAILTRAP_USERNAME,
                pass: process.env.MAILTRAP_PASSWORD,
            },
        });

        const mailOption = {
            from: process.env.MAILTRAP_SENDEREMAIL,
            to: user.email,
            subject: "chill just verifing your email buddy",
            text: `please click on the folllowing link : 

            ${process.env.BASE_URL}/api/v1/users/verify/${token}
            
            `,
            // html nahi likha iss liye clickable link nahi h.
        };

        await transporter.sendMail(mailOption); 

        res.status(201).json({
            message: "user registered successfully",
            success: true
        })

    } catch (error) {
        res.status(400).json({
            message: "user not registered",
            error,
            success: false
        })
    }
}

const verifyUser =  async(req, res) => {
    // get token from url
    // validate
    // find user based on token
    // if not
    // set isverified field to true
    // remove verification token
    // save
    // return response

    const {token} = req.params;
    console.log(token);
    if(!token){
        return res.status(400).json({
            message: "invalid token",
        })
    }
    const user = await User.findOne({verificationToken: token})
    if(!user){
        return res.status(400).json({
            message: "invalid token",
        })
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save()
}

const loginUser = async(req, res) => {
    const {email, password} = req.body
    if(!email || !password){
        return res.status(400).json({
            message: "all fields are required",
        })
    }

    try {
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                message: "invalid email or password",
            })
        }

        const isMatch = await bcrypt.compare(password, user.password);
        console.log(isMatch);
        if(!isMatch){
            return res.status(400).json({
                message: "invalid email or password",
            })
        }
        if(!user.isVerified){
            res.status(400).json({
                message: "please verify your email",
            })
        }
        

        const token = jwt.sign({id: user._id, role: user.role},
            process.env.JWT_SECRET,{
                expiresIn: '24h'
            }
        )

        const cookieOptions = {
            httpOnly: true,
            secure: true,
            maxAge: 24*60*60*1000
        }
        res.cookie("token", token, cookieOptions)

        res.status(200).json({
            success: true,
            message: "login successful",
            token, 
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
            }
        })

    } catch (error) {
        res.status(400).json({
            message: "user not login.",
            error,
            success: false,
        })   
    }
}

export {registerUser, verifyUser, loginUser};