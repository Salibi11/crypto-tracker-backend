import Crypto from "../models/crypto.js";
import Alert from "../models/alert.js";
import { checkAlert } from "../services/cryptoService.js";

export async function createAlert(req, res) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const { coinName, cond, targetPrice, endTime } = req.body;

    if (!coinName || !cond || targetPrice === undefined || targetPrice === null) {
      return res.status(400).json({
        message: "Sorry, all fields (coinName, cond, targetPrice) are required",
      });
    }

    if (typeof targetPrice !== "number" || targetPrice <= 0) {
      return res.status(400).json({
        message: "Target price must be a positive number",
      });
    }

    // توحيد تنسيق اسم العملة لاستخدامه في البحث والتخزين
    const formattedCoinName = coinName.toLowerCase().trim();

    // مثال: إذا أردت تفعيل الحد الأقصى للتنبيهات حسب نوع الحساب
    // const countedAlerts = await Alert.count({ where: { userId: req.user.id, status: "active" } });
    // if (req.user.role !== "premium" && countedAlerts >= 3) {
    //   return res.status(403).json({ message: "Free users can only have up to 3 active alerts" });
    // }

    const existedCoin = await Crypto.findOne({
      where: { coinId: formattedCoinName },
    });
    if (!existedCoin) {
      return res.status(404).json({
        message: `Crypto '${coinName}' NOT FOUND ${req.user.name}`,
      });
    }

    if (cond !== "below" && cond !== "above") {
      return res.status(400).json({
        message: "Condition must be one of [below, above]",
      });
    }

    if (endTime) {
      const checkEndTime = new Date(endTime);
      if (isNaN(checkEndTime.getTime())) {
        return res.status(400).json({ message: "Please enter a valid date format" });
      }
      if (checkEndTime <= new Date()) {
        return res.status(400).json({ message: "endTime must be in the future" });
      }
    }

    const duplicateAlert = await Alert.findOne({
      where: {
        userId: req.user.id,
        coinName: formattedCoinName,
        cond,
        targetPrice,
        status: "active",
      },
    });

    if (duplicateAlert) {
      return res.status(409).json({
        message: "You already have an active alert with these exact settings",
      });
    }

    const alert = await Alert.create({
      userId: req.user.id,
      userName: req.user.name,
      endTime: endTime || null,
      coinName: coinName, 
      targetPrice,
      cond,
    });

    await checkAlert(existedCoin.coinId, existedCoin.currentPrice);
    const createdAlert = await Alert.findByPk(alert.id);

    return res.status(201).json({
      message: `Alert is ready ${req.user.name}`,
      createdAlert,
    });
  } catch (error) {
    return res.status(500).json({
      message: "An error occurred while creating alert",
      details: error.message,
    });
  }
}

export async function getAlerts(req, res) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const alerts = await Alert.findAll({ where: { userId: req.user.id } });

    if (alerts.length === 0) {
      return res.status(404).json({ message: "No alerts existed" });
    }

    return res.status(200).json({ Alerts: alerts });
  } catch (error) {
    return res.status(500).json({
      message: "An error occurred during fetching",
      details: error.message,
    });
  }
}

export const deleteAlert = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const deletedAlert = await Alert.destroy({
      where: { userId: req.user.id, id: req.params.id },
    });

    if (!deletedAlert) {
      return res.status(404).json({ message: "No alert existed" });
    }

    return res.status(200).json({ message: "Alert deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "An error occurred during deleting",
      details: error.message,
    });
  }
};
