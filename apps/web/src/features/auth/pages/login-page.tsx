import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, App as AntdApp, Button, Form, Input, Typography } from 'antd';
import { Lock, Mail } from 'lucide-react';
import { loginSchema, type LoginInput } from '@devpulse/shared-validation';
import { AuthLayout } from '../../../layouts/auth-layout';
import { extractApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../hooks/auth-context';

const { Text } = Typography;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { message } = AntdApp.useApp();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFinish = async (values: LoginInput) => {
    setErrorMsg(null);
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

    setSubmitting(true);
    try {
      await login(parsed.data);
      void message.success('Đăng nhập thành công');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, 'Đăng nhập thất bại'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Đăng nhập"
      subtitle="Truy cập Dashboard giám sát ứng dụng của bạn"
    >
      {errorMsg && (
        <Alert
          type="error"
          showIcon
          message={errorMsg}
          style={{ marginBottom: 16 }}
        />
      )}

      <Form<LoginInput>
        layout="vertical"
        onFinish={(vals) => void handleFinish(vals)}
        requiredMark={false}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không hợp lệ' },
          ]}
        >
          <Input
            size="large"
            prefix={<Mail size={16} color="#94a3b8" />}
            placeholder="you@company.com"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
        >
          <Input.Password
            size="large"
            prefix={<Lock size={16} color="#94a3b8" />}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={submitting}
          style={{ marginTop: 8 }}
        >
          Đăng nhập
        </Button>
      </Form>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <Text type="secondary">
          Chưa có tài khoản? <Link to="/register">Đăng ký miễn phí</Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
