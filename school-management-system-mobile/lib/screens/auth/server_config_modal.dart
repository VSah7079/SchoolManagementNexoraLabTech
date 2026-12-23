import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import '../../config/api_constants.dart';

class ServerConfigModal extends StatefulWidget {
  const ServerConfigModal({super.key});

  @override
  State<ServerConfigModal> createState() => _ServerConfigModalState();
}

class _ServerConfigModalState extends State<ServerConfigModal> {
  final TextEditingController _urlController = TextEditingController();
  bool _testing = false;
  String? _testResult;

  @override
  void initState() {
    super.initState();
    _urlController.text = ApiConstants.baseUrl;
  }

  Future<void> _testConnection() async {
    setState(() {
      _testing = true;
      _testResult = null;
    });

    try {
      final baseUrl = _urlController.text.trim().replaceFirst(
        RegExp(r'/+$'),
        '',
      );
      final response = await http
          .get(Uri.parse('$baseUrl${ApiConstants.plansPath}'))
          .timeout(const Duration(seconds: 5));
      if (!mounted) return;
      if (response.statusCode == 200) {
        setState(() => _testResult = '✓ School API is reachable.');
      } else if (response.statusCode == 400) {
        setState(
          () => _testResult =
              '✓ API is reachable. Configure a school tenant to sign in.',
        );
      } else {
        setState(
          () => _testResult =
              '⚠️ API responded with status ${response.statusCode}. Check the URL.',
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _testResult =
              '⚠️ Could not connect ($e). Check the API URL and server.';
        });
      }
    } finally {
      if (mounted) setState(() => _testing = false);
    }
  }

  Future<void> _save() async {
    await ApiConstants.setBaseUrl(_urlController.text.trim());
    if (!mounted) return;
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Server endpoint set to: ${_urlController.text.trim()}'),
        backgroundColor: const Color(0xFF10B981),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        left: 20,
        right: 20,
        top: 24,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Server Endpoint Config',
                style: GoogleFonts.outfit(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              IconButton(
                icon: const Icon(Icons.close),
                onPressed: () => Navigator.pop(context),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Select or enter backend API URL for live database synchronization:',
            style: GoogleFonts.outfit(
              fontSize: 13,
              color: const Color(0xFF64748B),
            ),
          ),
          const SizedBox(height: 16),
          // Quick presets
          Wrap(
            spacing: 8,
            children: [
              ActionChip(
                label: const Text('Android Emulator (10.0.2.2)'),
                onPressed: () => setState(
                  () => _urlController.text = ApiConstants.defaultEmulatorUrl,
                ),
              ),
              ActionChip(
                label: const Text('Localhost / USB (Port 5001)'),
                onPressed: () => setState(
                  () => _urlController.text = ApiConstants.defaultLocalhostUrl,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _urlController,
            decoration: const InputDecoration(
              labelText: 'API Base URL',
              prefixIcon: Icon(Icons.dns_rounded),
            ),
          ),
          if (_testResult != null) ...[
            const SizedBox(height: 10),
            Text(
              _testResult!,
              style: GoogleFonts.outfit(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: _testResult!.startsWith('✓')
                    ? const Color(0xFF10B981)
                    : const Color(0xFFF59E0B),
              ),
            ),
          ],
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _testing ? null : _testConnection,
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: _testing
                      ? const SizedBox(
                          height: 18,
                          width: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Test Ping'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: _save,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    backgroundColor: const Color(0xFF2563EB),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text('Save URL'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
