import { DataTypes } from 'sequelize';
import conObj from '../config/db.js';
import User from './user.js';
import Crypto from './crypto.js';

const Alert = conObj.define('Alert', {
    userId : { type : DataTypes.INTEGER , allowNull: false },

    userName: { type : DataTypes.STRING , allowNull: false } ,

    coinName: { type: DataTypes.STRING ,allowNull: false , set(value) {
        if (typeof value === 'string') {
            this.setDataValue('coinName', value.toLowerCase().trim());
        } }
    },

    cond: { type: DataTypes.ENUM('above', 'below'), allowNull: false }, 
    
    targetPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('active', 'triggered', 'expired'),
        defaultValue: 'active',
    },
    endTime: {
        type: DataTypes.DATE,
        allowNull: true
    }
});


User.hasMany(Alert, { foreignKey: 'userId', onDelete: 'CASCADE' });
Alert.belongsTo(User, { foreignKey: 'userId' });

Crypto.hasMany(Alert, { foreignKey: 'coinName', sourceKey: 'coinId', onDelete: 'CASCADE' });
Alert.belongsTo(Crypto, { foreignKey: 'coinName', targetKey: 'coinId' });

export default Alert;
