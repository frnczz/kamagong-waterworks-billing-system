import 'package:flutter/material.dart';
import 'dashboard_screen.dart'; // Keep this import
import 'billing_screen.dart';
import 'profile_screen.dart';
import 'transaction_history_screen.dart';
import 'inbox_screen.dart'; // Ensure this import is present
import 'package:logger/logger.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'edit_profile_screen.dart';
import 'settings_screen.dart';
import 'faq_screen.dart';
import 'about_screen.dart';

final logger = Logger();

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  HomeScreenState createState() => HomeScreenState();
}

class HomeScreenState extends State<HomeScreen> {
  int _selectedIndex = 0;
  String customerName = '';
  String customerEmail = '';

  // Define the pages for the bottom navigation bar
  final List<Widget> _pages = [
    const DashboardScreen(
      customerName: "",
      accountBalance: 0.0,
      recentTransactions: [],
    ), // Dashboard
    const BillingScreen(), // Bills
    const TransactionHistoryScreen(), // Transactions
    const ProfileScreen(), // Profile
    // Note: Inbox is not included here since it's in the drawer
  ];

  void _onItemTapped(int index) {
    setState(() {
      _selectedIndex = index;
    });
  }

  @override
  void initState() {
    super.initState();
    _fetchCustomerData();
  }

  Future<void> _fetchCustomerData() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('access_token');

    try {
      final response = await http.get(
        Uri.parse('http://localhost:8000/api/customers/'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        setState(() {
          customerName = data['full_name'] ?? '';
          customerEmail = data['email'] ?? '';
        });
      } else {
        logger.e('Error fetching customer data: ${response.body}');
      }
    } catch (e) {
      logger.e('Error fetching customer data: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Kamagong Waterworks"),
        backgroundColor: Colors.blueAccent,
      ),
      drawer: Drawer(
        child: Column(
          children: [
            UserAccountsDrawerHeader(
              accountName: Text(
                customerName.isNotEmpty ? customerName : "Loading...",
                style:
                    const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              accountEmail: Text(
                customerEmail.isNotEmpty ? customerEmail : "Loading...",
                style: const TextStyle(fontSize: 14),
              ),
              currentAccountPicture: const CircleAvatar(
                backgroundImage: AssetImage("assets/profile.jpg"),
              ),
              decoration: BoxDecoration(color: Colors.blueAccent),
            ),
            Expanded(
              child: ListView(
                padding: EdgeInsets.zero,
                children: [
                  const Divider(),
                  _drawerItem(Icons.person, "Edit Profile", () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) => const EditProfileScreen()),
                    );
                  }),
                  _drawerItem(Icons.settings, "Settings", () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) => const SettingsScreen()),
                    );
                  }),
                  _drawerItem(Icons.help, "FAQ", () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) => const FaqScreen()),
                    );
                  }),
                  _drawerItem(Icons.info, "About", () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) => const AboutScreen()),
                    );
                  }),
                  const Divider(),
                  _drawerItem(Icons.inbox, "Inbox", () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) => const InboxScreen()),
                    );
                  }),
                  const Divider(),
                  _drawerItem(Icons.logout, "Logout", () {
                    Navigator.pushReplacementNamed(context, '/login');
                  }),
                ],
              ),
            ),
          ],
        ),
      ),
      body: _pages[_selectedIndex], // Directly use the selected page
      bottomNavigationBar: BottomNavigationBar(
        items: [
          BottomNavigationBarItem(
            icon: Icon(Icons.dashboard),
            label: 'Dashboard',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.receipt_long),
            label: 'Bills',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.history),
            label: 'Transactions',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.person),
            label: 'Profile',
          ),
        ],
        currentIndex: _selectedIndex,
        onTap: _onItemTapped,
        selectedItemColor: Colors.blueAccent,
        unselectedItemColor: Colors.grey,
      ),
    );
  }

  Widget _drawerItem(IconData icon, String title, VoidCallback onTap) {
    return ListTile(
      leading: Icon(icon, color: Colors.blueAccent),
      title: Text(title),
      onTap: () {
        Navigator.pop(context);
        onTap();
      },
    );
  }
}
