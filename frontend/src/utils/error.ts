export const getApiErrorMessage = (error: any): string => {
  if (!error) return 'Something went wrong. Please try again.';

  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.response?.data?.details) {
    return error.response.data.details;
  }

  if (error.message && typeof error.message === 'string') {
    // Basic network or generic JS errors that aren't backend traces
    if (error.message.includes('Network Error')) return 'Network error. Please check your connection.';
    return error.message;
  }

  return 'Something went wrong. Please try again.';
};
