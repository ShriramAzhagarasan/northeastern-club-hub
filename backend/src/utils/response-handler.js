//to display success status
export const setSuccess = (data, res) => {
    res.status(200).json({
        success: true,
        data: data,
    });
};
  ///to display error status (accepts an Error or a message string, and an optional HTTP status)
export const setError = (error, res, status = 500) => {
    res.status(status).json({
        success: false,
        code: status === 500 ? "ServerError" : `ERR_${status}`,
        message: typeof error === "string" ? error : error.message,
    });
};
