import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../utils/json_utils.dart';

class StudentIdScreen extends StatefulWidget {
  const StudentIdScreen({super.key});

  @override
  State<StudentIdScreen> createState() => _StudentIdScreenState();
}

class _StudentIdScreenState extends State<StudentIdScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic> _profile = {};

  String get _token => AuthService().currentUser?.token ?? '';
  String get _schoolName =>
      AuthService().currentUser?.schoolName ?? 'School';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final profile = asMap(
        await ApiService.get('/students/profile/me', token: _token),
      );
      if (!mounted) return;
      setState(() {
        _profile = profile;
        _loading = false;
      });
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _loading = false;
      });
    } on Exception catch (error) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load your student ID: $error';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final studentName = _profile['name']?.toString() ??
        AuthService().currentUser?.name ??
        'Student';
    final admissionNumber = _profile['admissionNumber']?.toString() ?? '';
    final classDetails = [
      _profile['className']?.toString(),
      if ((_profile['section']?.toString() ?? '').isNotEmpty)
        'Section ${_profile['section']}',
    ].whereType<String>().where((value) => value.isNotEmpty).join(' • ');
    final qrValue = admissionNumber.isEmpty
        ? ''
        : 'NEXORA-STUDENT:$admissionNumber';

    return Scaffold(
      appBar: AppBar(title: const Text('Digital student ID')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(_error!, textAlign: TextAlign.center),
                  ),
                  FilledButton.icon(
                    onPressed: _load,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Retry'),
                  ),
                ],
              ),
            )
          : Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: Card(
                  clipBehavior: Clip.antiAlias,
                  child: SizedBox(
                    width: 360,
                    child: Column(
                      children: [
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(20),
                          color: Theme.of(context).colorScheme.primary,
                          child: Column(
                            children: [
                              const Icon(
                                Icons.school_rounded,
                                size: 36,
                                color: Colors.white,
                              ),
                              const SizedBox(height: 8),
                              Text(
                                _schoolName,
                                textAlign: TextAlign.center,
                                style: Theme.of(context)
                                    .textTheme
                                    .titleMedium
                                    ?.copyWith(color: Colors.white),
                              ),
                              const Text(
                                'STUDENT ID',
                                style: TextStyle(
                                  color: Colors.white70,
                                  letterSpacing: 2,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 20),
                        CircleAvatar(
                          radius: 34,
                          child: Text(initialOf(studentName)),
                        ),
                        const SizedBox(height: 12),
                        Text(
                          studentName,
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        const SizedBox(height: 4),
                        Text(classDetails.isEmpty ? 'Student' : classDetails),
                        const SizedBox(height: 6),
                        Text(
                          admissionNumber.isEmpty
                              ? 'Admission number unavailable'
                              : 'Admission No. $admissionNumber',
                        ),
                        if (qrValue.isNotEmpty) ...[
                          const SizedBox(height: 18),
                          QrImageView(
                            data: qrValue,
                            version: QrVersions.auto,
                            size: 150,
                            semanticsLabel: 'Student admission QR code',
                          ),
                          const Padding(
                            padding: EdgeInsets.fromLTRB(20, 0, 20, 20),
                            child: Text(
                              'Show this QR code to school staff for identification.',
                              textAlign: TextAlign.center,
                            ),
                          ),
                        ] else
                          const Padding(
                            padding: EdgeInsets.all(20),
                            child: Text(
                              'A QR code is unavailable because the admission number is missing.',
                              textAlign: TextAlign.center,
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
    );
  }
}
