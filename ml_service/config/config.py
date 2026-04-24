import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    DEBUG = False
    TESTING = False
    ENV = os.getenv('FLASK_ENV', 'development')
    ML_SERVICE_KEY = os.getenv('ML_SERVICE_KEY', 'dev_ml_service_key')
    FLASK_PORT = os.getenv('FLASK_PORT', 5001)
    BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5000')

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True

class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False

config = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
}
