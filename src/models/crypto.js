import { DataTypes } from 'sequelize';
import conObj from '../config/db.js';

const Crypto = conObj.define('Crypto', {
    coinId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    coinName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    symbol: {
        type: DataTypes.STRING,
        allowNull: false,
        set (value){if(typeof value === 'string') this.setDataValue('symbol', value.toUpperCase().trim());}
    },
    currentPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
    marketCap: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    priceChange24h: {
        type: DataTypes.FLOAT,
        allowNull: true,
    }
});

export default Crypto;
