import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// Entry page of the bundled original UI (assets/web/splash/index.html).
const _startPage = 'assets/web/splash/index.html';
const _supabaseUrl = 'https://ulkveygyyojadpfffqxb.supabase.co';
const _supabasePublishableKey =
    'sb_publishable_T-IRNju2u3o8OMyUygEVLA_PhPbxsYv';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: _supabaseUrl,
    publishableKey: _supabasePublishableKey,
  );
  SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.light,
    systemNavigationBarColor: Colors.white,
    systemNavigationBarIconBrightness: Brightness.dark,
  ));
  runApp(const SulatBaybayinApp());
}

class SulatBaybayinApp extends StatelessWidget {
  const SulatBaybayinApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Sulat Baybayin',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
            useMaterial3: true, colorSchemeSeed: const Color(0xFF1A1F4E)),
        home: const WebShell(),
      );
}

class WebShell extends StatefulWidget {
  const WebShell({super.key});

  @override
  State<WebShell> createState() => _WebShellState();
}

class _WebShellState extends State<WebShell> {
  static const _lockViewport = '''
(function(){var m=document.querySelector('meta[name=viewport]');
var c='width=device-width,initial-scale=1,viewport-fit=cover';
if(m){m.setAttribute('content',c);}else{m=document.createElement('meta');m.name='viewport';m.content=c;document.head.appendChild(m);}})();
''';

  late final WebViewController _controller = WebViewController()
    ..setJavaScriptMode(JavaScriptMode.unrestricted)
    ..setBackgroundColor(const Color(0xFF1A1F4E))
    ..setNavigationDelegate(NavigationDelegate(
      // Keep the app sandboxed to its bundled pages.
      onNavigationRequest: (req) {
        final scheme = Uri.tryParse(req.url)?.scheme ?? '';
        const allowed = {'file', 'about', 'data', 'blob', 'flutter-asset'};
        return allowed.contains(scheme)
            ? NavigationDecision.navigate
            : NavigationDecision.prevent;
      },
      onPageFinished: (_) => _controller.runJavaScript(_lockViewport),
    ))
    ..loadFlutterAsset(_startPage);

  Future<void> _onBack() async {
    if (await _controller.canGoBack()) {
      await _controller.goBack();
    } else {
      await SystemNavigator.pop();
    }
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: false,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) _onBack();
        },
        child: Scaffold(
          backgroundColor: const Color(0xFF1A1F4E),
          body: WebViewWidget(controller: _controller),
        ),
      );
}
