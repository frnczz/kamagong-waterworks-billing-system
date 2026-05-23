import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:logger/logger.dart';

final logger = Logger();

class ApiService {
  Future<void> fetchCustomerData() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('access_token');

    final response = await http.get(
      Uri.parse('http://10.0.2.2:8000/api/customers/me/'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      logger.i('Customer data: $data'); // Use logger to log info
    } else {
      logger.e(
          'Failed to fetch data: ${response.statusCode}'); // Use logger to log errors
    }
  }
}

Future<bool> registerUser(String fullName, String username, String password,
    String phoneNumber) async {
  final url = Uri.parse(
      'http://127.0.0.1:8000/api/register/'); // Replace with your backend URL
  final response = await http.post(
    url,
    headers: {'Content-Type': 'application/json'},
    body: json.encode({
      'full_name': fullName,
      'username': username,
      'password': password,
      'phone_number': phoneNumber,
    }),
  );

  if (response.statusCode == 201) {
    return true;
  } else {
    return false;
  }
}
