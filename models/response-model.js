class ResponseModel {
    constructor(isSuccess = true, message = "", data = null) {
        this.isSuccess = isSuccess;
        this.message = message;
        this.data = data;
    }

    static success(data = null, message = "Success") {
        return new ResponseModel(true, message, data);
    }

    static error(message = "Error", data = null) {
        return new ResponseModel(false, message, data);
    }
}

module.exports = ResponseModel;
