import 'package:flutter/material.dart';

class FaqScreen extends StatelessWidget {
  const FaqScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text("Frequently Asked Questions"),
        backgroundColor: Colors.blueAccent,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            ExpansionTile(
              title: const Text("What is Kamagong Waterworks?"),
              children: [
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Text(
                    "Kamagong Waterworks is a water service provider dedicated to ensuring clean and safe water for our community.",
                  ),
                ),
              ],
            ),
            ExpansionTile(
              title: const Text("How can I contact customer support?"),
              children: [
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Text(
                    "You can contact us via email at support@kamagong.com or call us at (123) 456-7890.",
                  ),
                ),
              ],
            ),
            // Add more FAQs as needed
          ],
        ),
      ),
    );
  }
}
