import bcrypt from "bcrypt";
import User from "../models/user.js";
import jwt from "jsonwebtoken";

export async function signUp (req,res){
try {
    let {name , gmail ,password } = req.body ;

    if (!name || !gmail || !password) return res.status(400).json({message:"All Data Are Needed"})
    
    gmail = gmail.toLowerCase().trim();

    name = name.charAt(0).toUpperCase()+name.slice(1).toLowerCase().trim();

    const userExisted = await User.findOne({where:{gmail}});

    if (userExisted) return res.status(409).json({message:"gmail Address is used before"});

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);

    const newUser = await User.create({
        name ,
        gmail ,
        password : hashedPassword 
    })
    return res.status(201).json({
            message: `${name} is created successfully`,
            user: {
                id: newUser.id,
                name: newUser.name,
                gmail: newUser.gmail,
                role: newUser.role
            }})

} catch (error) {
        return res.status(500).json({ message: `Error in server : ${error.message}` });
    }
}
/////////////////////////////////////////
export const signIn = async (req, res) => {
    try {
        let { gmail, password } = req.body;
        if (!gmail || !password) {
            return res.status(400).json({ message: "All fields are needed to log in" });
        }
        gmail = gmail.toLowerCase().trim();

        const user = await User.findOne({where:{ gmail }});

        const dummy = user ? user.password : process.env.DUMMY_PASS ;

        const isTruePassword = await bcrypt.compare(password,dummy);


        if (!user || !isTruePassword) {
            return res.status(401).json({ message: "Your data is incorrect OR Sign Up" });
        }


        await giveToken(user, res);

        return res.status(200).json({ message: `Hello ${user.name}` });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
////////////////////////////////////////
export async function giveToken(user, res) {

        const rToken = jwt.sign(
        { id: user.id },
        process.env.R_JWT_SECRET,
        { expiresIn: "5m" }
    );
    user.rToken = rToken; 
    await user.save();

   
    const load = { id: user.id, name: user.name, role: user.role };
    const token = jwt.sign(load, process.env.JWT_SECRET, {
        expiresIn: "2m",
    });

   
    res.cookie("accessToken", token, {
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 2 * 60 * 1000
    });

    res.cookie("refreshToken", rToken, {
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 5 * 60 * 1000
    });
}
////////////////////////////////////////
export async function refreshToken(req, res) {
    try {
        const rt = req.cookies?.refreshToken;
        if (!rt) {
            return res.status(401).json({ message: "Ops, Session expired. Try again to login" });
        }

        const decode = jwt.verify(rt, process.env.R_JWT_SECRET);

        const user = await User.findByPk(decode.id);
        if (!user || rt !== user.rToken) {
            if (user) {
                user.rToken = null;
                await user.save();
            }
            const cookieOptions = {
            sameSite: "lax",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production" }

            res.clearCookie("accessToken", cookieOptions);
            res.clearCookie("refreshToken", cookieOptions);
            return res.status(403).json({ message: "ALERT : Invalid session" });
        }

        // refresh both tokens
        await giveToken(user, res);
        return res.status(200).json({ message: `Tokens rotated and refreshed successfully, ${user.name}` });

    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            res.clearCookie("accessToken");
            res.clearCookie("refreshToken");
            return res.status(401).json({ message: "Session expired, please login again" });
        }
        return res.status(500).json({ message: "Server error during token refresh", details: error.message });
    }
}


export async function Logout(req, res) {
    try {
        const rt = req.cookies?.refreshToken;
        let user = null;

        if (rt) {
            const [, updatedUser] = await User.update(
                { rToken: null },
                { where: { rToken: rt }, returning: true }
            );
            user = updatedUser?.[0];
        }

        const cookieOptions = {
            sameSite: "lax",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        };

        res.clearCookie("accessToken", cookieOptions);
        res.clearCookie("refreshToken", cookieOptions);

        const farewellMessage = user
            ? `Logged out successfully, Bye Bye ${user.name}`
            : "Logged out successfully";

        return res.status(200).json({ message: farewellMessage });
    } catch (error) {
        console.error("Logout Error:", error);
        return res.status(500).json({ message: "Error during logout" });
    }
}


export const upgrade = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ message: "Unauthorized user" });
        }

        if (req.user.role === "premium") {
            return res.status(400).json({ message: "You are already a premium user" });
        }

        const [updatedCount, upgradedUser] = await User.update(
            { role: "premium" },
            {
                where: { id: req.user.id },
                returning: true,
            }
        );

        if (!updatedCount) return res.status(404).json({ message: "User not found" });

        await giveToken(upgradedUser[0], res);

        return res.status(200).json({message:`Congratulations ${upgradedUser[0].name}, you are upgraded`});
    } catch (error) {
        console.error("Upgrade Error:", error);
        return res.status(500).json({ message: "Sorry, error during upgrading" });
    }
};
