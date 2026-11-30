import bcrypt from "bcrypt";
import User from "../models/user.js";
import jwt from "jsonwebtoken";

export async function signUp (req,res){
try {
    const {name , email ,password } = req.body ;

    if (!name || !email || !password) return res.status(400).json({message:"All Data Are Needed"})
    
    const userExisted = await User.findOne({where:{email}});
    if (userExisted) return res.status(400).json({message:"Email Address is used before"});

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);

    const newUser = await User.create({
        name ,
        email ,
        password : hashedPassword 
    })
    return res.status(201).json({
            message: `${name} is created successfully`,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }})

} catch (error) {
        return res.status(500).json({ message: `Error in server : ${error.message}` });
    }
}
/////////////////////////////////////////
export const signIn = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "All fields are needed to log in" });
        }

        const user = await User.findOne({where:{ email }});
        if (!user) {
            return res.status(401).json({ message: "Your data is incorrect OR Sign Up" });
        }

        const isTruePassword = await bcrypt.compare(password, user.password);
        if (!isTruePassword) {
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
    try {
        
    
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
    } catch (error) {
        return res.status(500).json({message:`Error`},error.message);
        
    }
}
////////////////////////////////////////
export async function refreshToken(req,res){
try {
    const rt = req.cookies.refreshToken;
    if(!rt) return res.status(401).json({message:`Ops,Session expired. Try again to login`});
    const decode = jwt.verify(rt,process.env.R_JWT_SECRET);
   
   
    //Probably user logged out before old rt dies :
    const user = await User.findByPk(decode.id);
    if(!user || rt !== user.rToken) {
    //second condition if this incoming token is old and has already been used to generate a new token
    // (either because the same user used it, or because a hacker stole it and used it before him).
        if(user) {user.rToken = null ; await user.save() ;}
        return res.status(403).json({message:`ALERT : Invalid session`});
    
}
    //refresh both of tokens
    await giveToken(user,res);
    return res.status(200).json({ message: `Tokens rotated and refreshed successfully,${user.name}` });

} catch  {
    return res.status(401).json({message:"Error in Login operation"})
}
}

export async function Logout(req, res) {
    try {
        const rt = req.cookies.refreshToken;
        let user = null;

        if (rt) {
           const [,updatedUser] = await User.update({ rToken: null },{ where:{ rToken: rt }, returning: true });
           user = updatedUser[0];
        }

        const cookieOptions = {
            sameSite: "lax",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        };

        res.clearCookie("accessToken", cookieOptions);
        res.clearCookie("refreshToken", cookieOptions);

        // 3. استخدام الشرط الثلاثي (Ternary) لتجنب الانهيار إذا كان user غير موجود
        const farewellMessage = user 
            ? `Logged out successfully, Bye Bye ${user.name}` 
            : "Logged out successfully";

        return res.status(200).json({ message: farewellMessage });

    }
    catch(error) {
        return res.status(500).json({ message: "Error during logout" });
    }
}

export const upgrade = async (req,res)=>{
    try{
    const [updatedCount,upgradedUser] = await User.update({role:'premium'},
        {
        where:{id:req.user.id},
        returning:true
    }
);
     if (!updatedCount/*updatedCount === 0 */) {
            return res.status(404).json({ message: "User not found" });
        }
    await giveToken(upgradedUser[0],res);
    return res.status(200).json({message:`Congratulations ${upgradedUser[0].name} , you are upgraded`});
    }
    catch {
        return res.status(500).json({message:`Soory , Error during Upgrading`});
    }
}