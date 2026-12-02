import { DataTypes } from "sequelize";
import conObj from "../config/db.js";

const User = conObj.define("User", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    set (value){if(typeof value === 'string') this.setDataValue('email', value.charAt(0).toUpperCase()+value.slice(1).toLowerCase().trim());}
  },
  gmail: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    set (value){if(typeof value === 'string') this.setDataValue('email', value.toLowerCase().trim());}
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: 'free'
  },
  rToken: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

export default User;