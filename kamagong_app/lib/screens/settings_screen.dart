import 'package:flutter/material.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Settings"),
        backgroundColor: Colors.blueAccent,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            ListTile(
              title: const Text("Notification Settings"),
              leading: const Icon(Icons.notifications),
              onTap: () {
                // Handle notification settings
              },
            ),
            const Divider(),
            ListTile(
              title: const Text("Privacy Policy"),
              leading: const Icon(Icons.privacy_tip),
              onTap: () {
                // Handle privacy policy
              },
            ),
            const Divider(),
            ListTile(
              title: const Text("Terms of Service"),
              leading: const Icon(Icons.article),
              onTap: () {
                // Handle terms of service
              },
            ),
            const Divider(),
            ListTile(
              title: const Text("Help & Support"),
              leading: const Icon(Icons.help),
              onTap: () {
                // Handle help & support
              },
            ),
          ],
        ),
      ),
    );
  }
}
