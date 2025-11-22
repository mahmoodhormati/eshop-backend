const express = require("express");
const cors=require('cors');

const userRouter=require('./routes/user-routes')
const app = express();
require("dotenv").config({ debug: true });

const startupDebug = require("debug")("debugger");
startupDebug("hello from mahmood debugger");

app.use(cors())
app.use(express.json());


app.use('/api/users',userRouter);








const port = process.env.APP_PORT || 3001;

app.listen(port, () => {
  console.log(`listening port ${port}`);
});