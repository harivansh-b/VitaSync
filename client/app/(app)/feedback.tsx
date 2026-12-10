import React, { useState } from 'react';
import { View } from 'react-native';
import { useFeedback } from '@/components/Feedback';
import FeedbackItem, { topics } from '@/components/FeedbackItem';
import { Button, Card, Chips, Divider, Field, IconButton, Loaded, Notice, Screen, T } from '@/components/kit';
import { api, messageOf, type Feedback, type FeedbackTopic } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

export default function FeedbackScreen() {
  const state = useLoad(api.listFeedback);
  const { toast } = useFeedback();
  const [rating, setRating] = useState(0);
  const [topic, setTopic] = useState<FeedbackTopic>('care');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!rating) return setError('Choose a rating from 1 to 5.');
    if (message.trim().length < 5) return setError('Write a few words about what happened.');
    setBusy(true); setError(null);
    try {
      const sent: Feedback = await api.sendFeedback({ rating, topic, message: message.trim() });
      state.change((list) => [sent, ...list]);
      setRating(0); setMessage(''); toast('Feedback sent');
    } catch (problem) { setError(messageOf(problem)); }
    setBusy(false);
  };

  return (
    <Screen back title="Feedback" subtitle="Healthcare providers can read this and see your name" refresh={state.refresh}>
      <Chips label="Topic" options={topics} value={topic} onChange={setTopic} />
      <View style={{ gap: 4 }}>
        <T variant="label">How was it?</T>
        <View role="radiogroup" aria-label="Rating" style={{ flexDirection: 'row', marginLeft: -10 }}>
          {[1, 2, 3, 4, 5].map((value) => <IconButton key={value} icon={value <= rating ? 'star' : 'star-outline'} label={`${value} out of 5`} onPress={() => setRating(value)} color="primary" size={28} />)}
        </View>
      </View>
      <Field label="What happened?" value={message} onChangeText={setMessage} multiline maxLength={2000} />
      {error && <Notice tone="danger">{error}</Notice>}
      <Button title="Send feedback" onPress={send} busy={busy} />
      <Loaded state={state}>
        {(list) => list.length > 0 && (
          <View style={{ gap: 10 }}>
            <T variant="heading">Sent</T>
            <Card>{list.map((item, index) => <React.Fragment key={item.id}>{index > 0 && <Divider />}<FeedbackItem item={item} /></React.Fragment>)}</Card>
          </View>
        )}
      </Loaded>
    </Screen>
  );
}
