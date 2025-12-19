"""
Custom exceptions for the application.
"""


class AppException(Exception):
    """Base exception class for application errors."""
    
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class NotFoundException(AppException):
    """Exception raised when a resource is not found."""
    
    def __init__(self, resource: str, identifier: str):
        message = f"{resource} with id '{identifier}' not found"
        super().__init__(message, status_code=404)


class AlreadyExistsException(AppException):
    """Exception raised when trying to create a resource that already exists."""
    
    def __init__(self, resource: str, field: str, value: str):
        message = f"{resource} with {field}='{value}' already exists"
        super().__init__(message, status_code=409)


class ValidationException(AppException):
    """Exception raised for validation errors."""
    
    def __init__(self, message: str):
        super().__init__(message, status_code=422)


class UnauthorizedException(AppException):
    """Exception raised for unauthorized access."""
    
    def __init__(self, message: str = "Unauthorized"):
        super().__init__(message, status_code=401)


class ForbiddenException(AppException):
    """Exception raised for forbidden access."""
    
    def __init__(self, message: str = "Forbidden"):
        super().__init__(message, status_code=403)


class BadRequestException(AppException):
    """Exception raised for bad requests."""
    
    def __init__(self, message: str):
        super().__init__(message, status_code=400)


class ServiceUnavailableException(AppException):
    """Exception raised when a service is unavailable."""
    
    def __init__(self, service: str):
        message = f"{service} service is currently unavailable"
        super().__init__(message, status_code=503)
