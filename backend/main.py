#FastAPI is a web framework for building APIs with Python 3.6+ based on standard Python type hints. 
# It is designed to be easy to use and fast, allowing developers to create robust APIs quickly.
from fastapi import FastAPI

#Creates a root endpoint that returns a simple message indicating that the API is running. 
app = FastAPI(title = "Fit-My-Car", description = "A FastAPI application for car fitting and customization.", version = "1.0.0")

#When someone sends a GET request to the URL path "/", the root() function is called, and it returns a JSON response with a message indicating that the API is running.
@app.get("/")
def root():
    return {"message": "Fit-My-Car API is running!"}

#URL path "/about" is defined, and when a GET request is made to this path, the about() function is called.
@app.get("/about")
def about():
    return {"Authors": "Leon Keshishyan, Isac Guzman, Jason Quemquem, and Koda Camacho Jimenez", "Project": "Fit-My-Car"}    

@app.get("/search")
def search():
    return {"message": "Search endpoint is under construction."}

@app.get("/history")
def history():
    return {"message": "History endpoint is under construction."}

