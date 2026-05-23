import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'login_screen.dart'; // Import the LoginScreen

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final TextEditingController _usernameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  final TextEditingController _fullNameController = TextEditingController();
  final TextEditingController _contactController = TextEditingController();
  final TextEditingController _houseNumberController =
      TextEditingController(); // New controller for house number

  bool _isLoading = false;
  String? _errorMessage;

  Future<void> _register() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    final String username = _usernameController.text.trim();
    final String email = _emailController.text.trim();
    final String password = _passwordController.text.trim();
    final String fullName = _fullNameController.text.trim();
    final String contact = _contactController.text.trim();
    final String houseNumber =
        _houseNumberController.text.trim(); // Get house number

    // Check for empty fields
    if (email.isEmpty ||
        password.isEmpty ||
        username.isEmpty ||
        fullName.isEmpty ||
        contact.isEmpty ||
        houseNumber.isEmpty) {
      // Check for house number
      setState(() {
        _isLoading = false;
        _errorMessage = 'All fields are required';
      });
      return;
    }

    // Make the API request to register the user
    final response = await http.post(
      Uri.parse(
          'http://localhost:8000/api/register/'), // Update with your API endpoint
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'username': username,
        'email': email,
        'password': password,
        'full_name': fullName,
        'contact': contact,
        'house_number': houseNumber, // Include house number in the request
      }),
    );

    setState(() {
      _isLoading = false;
    });

    // Handle the response from the server
    if (response.statusCode == 201) {
      // Successful registration
      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (context) =>
                const LoginScreen(), // Navigate to the LoginScreen
          ),
        );
      }
    } else {
      final data = json.decode(response.body);
      setState(() {
        _errorMessage = data['error'] ?? 'Registration failed';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Text(
                "KAMAGONG WATERWORKS",
                style: TextStyle(
                  fontSize: 26,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.5,
                  color: Colors.blueAccent,
                ),
              ),
              const SizedBox(height: 10),
              const Icon(Icons.water_drop, size: 100, color: Colors.blueAccent),
              const SizedBox(height: 20),
              _buildTextField("Username", Icons.person, _usernameController),
              const SizedBox(height: 15),
              _buildTextField("Email", Icons.email, _emailController),
              const SizedBox(height: 15),
              _buildTextField("Password", Icons.lock, _passwordController,
                  obscureText: true),
              const SizedBox(height: 15),
              _buildTextField("Full Name", Icons.person, _fullNameController),
              const SizedBox(height: 15),
              _buildTextField(
                  "Contact Number", Icons.phone, _contactController),
              const SizedBox(height: 15),
              _buildTextField("House Number", Icons.home,
                  _houseNumberController), // New house number field
              const SizedBox(height: 20),
              if (_errorMessage != null) ...[
                Text(_errorMessage!, style: const TextStyle(color: Colors.red)),
                const SizedBox(height: 10),
              ],
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _register,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.blueAccent,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  child: _isLoading
                      ? const CircularProgressIndicator(color: Colors.white)
                      : const Text(
                          'Register',
                          style: TextStyle(fontSize: 18, color: Colors.white),
                        ),
                ),
              ),
              const SizedBox(height: 15),
              TextButton(
                onPressed: () {
                  Navigator.pop(context); // Go back to login screen
                },
                child: const Text(
                  "Already have an account? Login",
                  style: TextStyle(fontSize: 16, color: Colors.blueAccent),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(
    String hint,
    IconData icon,
    TextEditingController controller, {
    bool obscureText = false,
  }) {
    return TextField(
      controller: controller,
      obscureText: obscureText,
      decoration: InputDecoration(
        labelText: hint,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
        prefixIcon: Icon(icon),
        filled: true,
        fillColor: Colors.blue[50],
      ),
    );
  }
}
