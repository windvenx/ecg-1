import 'dart:io';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:image_picker/image_picker.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:lottie/lottie.dart';
import 'providers/app_state.dart';
import 'services/supabase_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SupabaseService.initialize();
  final appState = AppState();
  await appState.init();

  runApp(
    ChangeNotifierProvider.value(
      value: appState,
      child: const CardioCompanionApp(),
    ),
  );
}

class CardioCompanionApp extends StatelessWidget {
  const CardioCompanionApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Cardio Companion',
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF2196F3),
          primary: const Color(0xFF2196F3),
          surface: Colors.white,
        ),
        textTheme: GoogleFonts.manropeTextTheme(),
      ),
      home: const AuthWrapper(),
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    return appState.auth.currentUser == null ? const LoginScreen() : const HomeScreen();
  }
}

// --- ЭКРАН ВХОДА ---
class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _email = TextEditingController();
  final _pass = TextEditingController();
  bool _isLogin = true;
  bool _loading = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 50),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(20),
                  child: Image.asset('assets/logo.jpg', height: 120),
                ),
              ),
              const SizedBox(height: 40),
              Text(_isLogin ? 'С возвращением!' : 'Регистрация', 
                style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Color(0xFF1A237E))),
              const SizedBox(height: 10),
              Text('Ваше сердце под надежным контролем 24/7', 
                style: TextStyle(fontSize: 16, color: Colors.grey[600])),
              const SizedBox(height: 40),
              _buildField('Email', _email, Icons.email_outlined),
              const SizedBox(height: 20),
              _buildField('Пароль', _pass, Icons.lock_outline, obscure: true),
              const SizedBox(height: 40),
              if (_loading) 
                const Center(child: CircularProgressIndicator())
              else 
                SizedBox(
                  width: double.infinity,
                  height: 55,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF2196F3),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
                      elevation: 0
                    ),
                    onPressed: () async {
                      setState(() => _loading = true);
                      try {
                        final state = context.read<AppState>();
                        if (_isLogin) {
                          await state.auth.signIn(_email.text, _pass.text);
                        } else {
                          await state.auth.signUp(_email.text, _pass.text);
                        }
                        state.notifyListeners();
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Ошибка: $e')));
                      } finally {
                        setState(() => _loading = false);
                      }
                    },
                    child: Text(_isLogin ? 'Войти' : 'Создать аккаунт', 
                      style: const TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
                  ),
                ),
              const SizedBox(height: 20),
              Center(
                child: TextButton(
                  onPressed: () => setState(() => _isLogin = !_isLogin),
                  child: Text(_isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildField(String hint, TextEditingController controller, IconData icon, {bool obscure = false}) {
    return TextField(
      controller: controller,
      obscureText: obscure,
      decoration: InputDecoration(
        prefixIcon: Icon(icon, color: const Color(0xFF2196F3)),
        hintText: hint,
        filled: true,
        fillColor: Colors.grey[100],
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(15), borderSide: BorderSide.none),
      ),
    );
  }
}

// --- ГЛАВНЫЙ ЭКРАН ---
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final history = appState.history;

    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('Моя История ЭКГ', style: TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF1A237E))),
        actions: [
          IconButton(
            onPressed: () => appState.auth.signOut().then((_) => appState.notifyListeners()), 
            icon: const Icon(Icons.logout, color: Color(0xFF1A237E))
          ),
        ],
      ),
      body: Stack(
        children: [
          if (history.isEmpty)
            Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.monitor_heart_outlined, size: 100, color: Colors.blue.withOpacity(0.2)),
                  const SizedBox(height: 20),
                  Text('Пока нет анализов', style: TextStyle(fontSize: 18, color: Colors.grey[400])),
                ],
              ),
            )
          else
            ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
              itemCount: history.length,
              itemBuilder: (context, index) {
                final record = history[index];
                final results = (jsonDecode(record['results_json']) as List).cast<Map<String, dynamic>>();
                
                // Находим все "активные" диагнозы (более 50% вероятности)
                final activeResults = results.where((r) => double.parse(r['probability']) > 50).toList();
                
                // Если таких нет, берем первый (самый вероятный по версии модели)
                final List<Map<String, dynamic>> displayResults = activeResults.isNotEmpty ? activeResults : [results[0]];
                
                final String titleText = displayResults.map((r) => r['display_name']).join(' + ');
                final bool isUrgent = displayResults.any((r) => r['severity'] == 'high');
                final date = DateTime.parse(record['date']);

                return Container(
                  margin: const EdgeInsets.only(bottom: 15),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 10, offset: const Offset(0, 5))]
                  ),
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(15),
                    leading: Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: isUrgent ? Colors.red.withOpacity(0.1) : Colors.blue.withOpacity(0.1),
                        shape: BoxShape.circle
                      ),
                      child: Icon(isUrgent ? Icons.warning_amber_rounded : Icons.favorite_rounded, 
                        color: isUrgent ? Colors.red : Colors.blue),
                    ),
                    title: Text(titleText, 
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 5),
                        Text(DateFormat('dd MMMM, HH:mm').format(date)),
                        if (record['is_synced'] == 0)
                          const Text('Ожидает синхронизации...', style: TextStyle(color: Colors.orange, fontSize: 12)),
                      ],
                    ),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => _showResultDetail(context, results, record['image_path']),
                  ),
                );
              },
            ),
          if (appState.isLoading)
            Container(
              color: Colors.black.withOpacity(0.3),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const CircularProgressIndicator(color: Colors.white),
                    const SizedBox(height: 20),
                    const Text('Нейросеть анализирует снимок...', style: TextStyle(color: Colors.white, fontSize: 16)),
                  ],
                ),
              ),
            ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _pickAndAnalyze(context),
        label: const Text('НОВЫЙ АНАЛИЗ', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
        icon: const Icon(Icons.add_a_photo_rounded, color: Colors.white),
        backgroundColor: const Color(0xFF2196F3),
        elevation: 10,
      ),
    );
  }

  Future<void> _pickAndAnalyze(BuildContext context) async {
    final picker = ImagePicker();
    final image = await picker.pickImage(source: ImageSource.gallery);
    if (image == null) return;

    final appState = context.read<AppState>();
    final results = await appState.analyzeECG(File(image.path));
    
    if (results.isNotEmpty) {
      _showResultDetail(context, results, image.path);
    }
  }

  void _showResultDetail(BuildContext context, List<Map<String, dynamic>> results, String? imagePath) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        height: MediaQuery.of(context).size.height * 0.85,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(30)),
        ),
        child: Column(
          children: [
            const SizedBox(height: 10),
            Container(width: 50, height: 5, decoration: BoxDecoration(color: Colors.grey[300], borderRadius: BorderRadius.circular(10))),
            const SizedBox(height: 20),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Column(
                  children: [
                    if (imagePath != null && File(imagePath).existsSync())
                      ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Image.file(
                          File(imagePath),
                          height: 200,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      )
                    else
                      Container(
                        height: 200,
                        width: double.infinity,
                        decoration: BoxDecoration(color: Colors.grey[100], borderRadius: BorderRadius.circular(20)),
                        child: const Icon(Icons.image_not_supported_outlined, size: 50, color: Colors.grey),
                      ),
                    const SizedBox(height: 30),
                    const Text('Анализ завершен', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 20),
                    ...results.map((res) => _buildDetailCard(context, res)).toList(),
                    const SizedBox(height: 30),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailCard(BuildContext context, Map<String, dynamic> res) {
    final bool isUrgent = res['severity'] == 'high';
    final Color color = Color(int.parse(res['color'].replaceAll('#', '0xFF')));

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: isUrgent ? Colors.red.shade50 : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withOpacity(0.3), width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(child: Text(res['display_name'], style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color))),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 5),
                decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(20)),
                child: Text('${res['probability']}%', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
              ),
            ],
          ),
          const SizedBox(height: 15),
          Text(res['description'], style: const TextStyle(fontSize: 16, color: Colors.black87)),
          const Divider(height: 30),
          const Text('РЕКОМЕНДАЦИЯ:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, letterSpacing: 1.1)),
          const SizedBox(height: 8),
          Text(res['recommendation'], style: const TextStyle(fontSize: 15, height: 1.4)),
          if (isUrgent) ...[
            const SizedBox(height: 25),
            SizedBox(
              width: double.infinity,
              height: 55,
              child: ElevatedButton.icon(
                onPressed: () {}, // Тут можно добавить звонок 103
                icon: const Icon(Icons.phone_in_talk, color: Colors.white),
                label: const Text('ПОЗВОНИТЬ В СКОРУЮ', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Colors.white)),
                style: ElevatedButton.styleFrom(backgroundColor: Colors.red, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15))),
              ),
            )
          ],
        ],
      ),
    );
  }
}
