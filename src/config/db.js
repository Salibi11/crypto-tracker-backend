import { Sequelize } from 'sequelize';
//connection Object
const conObj = new Sequelize(
    process.env.PG_DATABASE,
    process.env.PG_USER,
    process.env.PG_PASSWORD,
    {
        host: process.env.PG_HOST,
        port: process.env.PG_PORT || 5432,
        dialect: 'postgres',//tell 'sequelize' the DB type generating SQL instructions
        logging: false, //not to show SQL instructions in terminal
    }
);

export const connection = async () => {
    try {
        await conObj.authenticate(); // test con
        await conObj.sync({ alter: true }); // passing for the Models files to create tables 
        console.log('PostgreSQL connected and synced successfully via Sequelize');
    } catch (error) {
        console.error('Sequelize connection error:', error.message);
        process.exit(1);
    }
};

export default conObj;
