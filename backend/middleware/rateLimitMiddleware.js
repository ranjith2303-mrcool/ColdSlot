const { rateLimit } = require("express-rate-limit");
const ratelimitMiddleware=rateLimit({
    windowMs:1*60*1000,
    limmit:5,
    message:{
        success:false,
        message:"too many request .try again some time"
    },
    strandardHeaders:"draft-8",
    legacyHeaders:false
});
module.exports=ratelimitMiddleware;