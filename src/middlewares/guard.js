import jwt from "jsonwebtoken";
import Alert from "../models/alert.js";

//AUTHENTICATION
export async function guard(req, res, next) {
  try {
    const token = req.cookies.accessToken;
    if (!token)
      return res.status(401).json({ message: `You must Sign in first` });
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decode;
    return next();
  } catch {
    return res.status(401).json({ message: `Problem with Login,try again` });
  }
}
//AUTHORIZATION BY ROLE

export const isUpgraded = async (req, res, next) => {
  try {
     if (!req.user) {
            return res.status(401).json({ message: "Unauthorized, please login first" });
        }

     if (req.user.role == "free") {
      const activedAlerts = await Alert.count({
        where: { userId: req.user.id, status: "active" },
      });

     if (activedAlerts >= 1) return res.status(403).json({message: `The active alerts limit for ${req.user.name} is done , Upgrade to get more Alerts `});
     return next();
    }
     else if (req.user.role == "premium") return next();
     return res.status(403).json({message:`Forbidden,your role is not free nor premium`});
     
  } catch {
    return res.status(500).json(`Error during check the role`);
  }
};