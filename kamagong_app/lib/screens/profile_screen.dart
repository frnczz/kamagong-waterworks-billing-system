import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:logger/logger.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  ProfileScreenState createState() => ProfileScreenState();
}

class ProfileScreenState extends State<ProfileScreen> {
  final Logger logger = Logger();
  String fullName = '';
  String email = '';
  bool isLoading = true;
  String errorMessage = '';

  @override
  void initState() {
    super.initState();
    _fetchUserProfile();
  }

  Future<void> _fetchUserProfile() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('access_token');
    final customerId = prefs.getString('customer_id');

    if (token == null || customerId == null) {
      setState(() {
        errorMessage = 'Profile data not available for now';
        isLoading = false;
        fullName = '...'; // Placeholder name
        email = '...'; // Placeholder email
      });
      return;
    }

    try {
      final response = await http.get(
        Uri.parse('http://10.0.2.2:8000/api/customers/$customerId/'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      logger.i('API Response Code: ${response.statusCode}');
      logger.i('API Response Body: ${response.body}');

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        setState(() {
          fullName = data['full_name'] ?? 'Unknown';
          email = data['email'] ?? 'Unknown';
          isLoading = false;
        });
      } else {
        setState(() {
          errorMessage = 'Error fetching profile data: ${response.body}';
          isLoading = false;
          fullName = '...'; // Placeholder name
          email = '...'; // Placeholder email
        });
      }
    } catch (e) {
      logger.e('Exception caught while fetching profile: $e');
      setState(() {
        errorMessage = 'Error fetching profile data: $e';
        isLoading = false;
        fullName = '...'; // Placeholder name
        email = '...'; // Placeholder email
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Profile"),
        centerTitle: true,
        backgroundColor: Colors.blueAccent,
        elevation: 0,
      ),
      body: Padding(
        padding: const EdgeInsets.all(20.0),
        child: isLoading
            ? const Center(child: CircularProgressIndicator())
            : errorMessage.isNotEmpty
                ? Center(
                    child:
                        Text(errorMessage, style: TextStyle(color: Colors.red)),
                  )
                : Column(
                    children: [
                      // Profile Picture
                      Container(
                        width: 100,
                        height: 100,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          image: DecorationImage(
                            image: NetworkImage(
                                'https://www.example.com/profile_picture'),
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                      const SizedBox(height: 20),
                      // Full Name
                      Text(
                        fullName,
                        style: const TextStyle(
                          fontSize: 26,
                          fontWeight: FontWeight.bold,
                          color: Colors.black,
                        ),
                      ),
                      const SizedBox(height: 10),
                      // Email
                      Text(
                        email,
                        style: const TextStyle(
                          fontSize: 16,
                          color: Colors.grey,
                        ),
                      ),
                      const SizedBox(height: 30),
                      // Profile Options
                      _buildProfileOption("Edit Profile", Icons.edit),
                      _buildProfileOption("Change Password", Icons.lock),
                      _buildProfileOption("Settings", Icons.settings),
                      _buildProfileOption("Logout", Icons.exit_to_app),
                    ],
                  ),
      ),
    );
  }

  Widget _buildProfileOption(String title, IconData icon) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 10),
      elevation: 5,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: ListTile(
        leading: Icon(icon, color: Colors.blueAccent),
        title: Text(
          title,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w500,
          ),
        ),
        onTap: () {
          if (title == "Logout") {
            _logout();
          }
          // Handle other options
        },
      ),
    );
  }

  Future<void> _logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('access_token'); // Remove the token

    // Check if the widget is still mounted before navigating
    if (mounted) {
      Navigator.pushReplacementNamed(
          context, '/login'); // Navigate to login screen
    }
  }
}
