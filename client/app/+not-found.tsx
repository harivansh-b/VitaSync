import React from 'react';
import { useRouter } from 'expo-router';
import { Button, Empty, Screen } from '@/components/kit';

export default function NotFoundScreen() {
  const router = useRouter();
  return <Screen title="Page not found"><Empty icon="map-marker-question-outline" title="There’s nothing here" text="The link may be old or mistyped." action={<Button title="Go to Today" onPress={() => router.replace('/')} />} /></Screen>;
}
