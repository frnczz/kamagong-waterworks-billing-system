import 'package:flutter/material.dart';
import 'screens/login_screen.dart'; // Import the login screen
import 'screens/home_screen.dart'; // Import the home screen

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Digital Water Billing',
      theme: ThemeData(
        primarySwatch: Colors.blue, // Use primarySwatch instead of primaryColor
        // Removed backgroundColor as it is not directly defined
        textTheme: const TextTheme(
          displayLarge: TextStyle(
            fontSize: 26,
            fontWeight: FontWeight.bold,
            color: Color(0xFF4A90E2),
          ), // Use displayLarge instead of headline1
          bodyLarge: TextStyle(
            fontSize: 16,
            color: Colors.black,
          ), // Use bodyLarge instead of bodyText1
          bodyMedium: TextStyle(
            fontSize: 14,
            color: Colors.black54,
          ), // Use bodyMedium instead of bodyText2
        ),
        inputDecorationTheme: const InputDecorationTheme(
          border: OutlineInputBorder(
            borderRadius: BorderRadius.all(Radius.circular(10)),
            borderSide: BorderSide(color: Color(0xFF4A90E2)),
          ),
          filled: true,
          fillColor: Color(0xFFE6F7FF), // Light fill color for text fields
          labelStyle: TextStyle(color: Color(0xFF4A90E2)),
          prefixIconColor: Color(0xFF4A90E2),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: Color(0xFF4A90E2), // Button color
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
            ),
            textStyle: TextStyle(fontSize: 18, color: Colors.white),
          ),
        ),
      ),
      initialRoute: '/login', // Set the initial route
      routes: {
        '/login': (context) => const LoginScreen(), // Define login route
        '/home': (context) => const HomeScreen(), // Define home route
      },
    );
  }
}
