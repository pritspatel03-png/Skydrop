// Development-only concept screens for kit flows without a corresponding API.
import { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { Body, Caption, H1, H2, Screen, Button, BackButton, Card, theme } from '@skydrop/ui-native';
import { preview } from './seed';
const blue = theme.colors.primary;
const s = StyleSheet.create({
  stack: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: '#EFEAE1',
    borderColor: blue,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    fontFamily: theme.fonts.regular,
    fontSize: 17,
    color: theme.colors.ink,
  },
  lower: { flexGrow: 1, justifyContent: 'flex-end', gap: 14, paddingBottom: 16 },
  link: { textAlign: 'center', color: blue, textDecorationLine: 'underline' },
  label: { fontFamily: theme.fonts.semibold, color: theme.colors.ink, fontSize: 16 },
});
function Title({ children }: { children: string }) {
  return (
    <View style={s.row}>
      <BackButton />
      <H2>{children}</H2>
    </View>
  );
}
function Choices({
  values,
  active,
  select,
}: {
  values: string[];
  active: string;
  select: (v: string) => void;
}) {
  return (
    <View style={[s.row, { flexWrap: 'wrap' }]}>
      {values.map((v) => (
        <Pressable
          key={v}
          onPress={() => select(v)}
          style={{
            padding: 12,
            minHeight: 46,
            borderRadius: 24,
            backgroundColor: v === active ? '#EAF1FF' : 'white',
            borderColor: v === active ? blue : '#E3DED4',
            borderWidth: 1.5,
          }}
        >
          <Text style={s.label}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Intro() {
  const [language, select] = useState('ગુજરાતી');
  return (
    <Screen padded={false}>
      <Svg viewBox="0 0 390 330" width="100%" height="39%" preserveAspectRatio="none">
        <Rect width={390} height={330} fill="#EAF1FF" />
        <Circle cx={300} cy={80} r={38} fill="#FFF1D6" />
        <Path d="M0 250H40V210H100V230H140V190H200V220H250V200H310V230H390V330H0Z" fill="#F3EFE7" />
        <Path d="M0 280H60V255H120V270H180V245H240V268H300V248H360V280H390V330H0Z" fill="#EFEAE1" />
        <Path
          d="M80 190 Q108 163 137 92"
          stroke="#6758D7"
          strokeDasharray="4 5"
          strokeWidth={2}
          fill="none"
        />
        <Rect
          x={122}
          y={70}
          width={36}
          height={36}
          rx={5}
          rotation={45}
          origin="140,88"
          fill="#FF9F1C"
        />
        <Path d="M220 122h25m10 0h25M232 130h36" stroke="#6758D7" strokeWidth={4} />
        <Rect x={242} y={133} width={16} height={12} rx={2} stroke="#0B7A5A" fill="white" />
      </Svg>
      <View style={{ padding: 20, gap: 14, flex: 1 }}>
        <H1>Choose your language</H1>
        {['ગુજરાતી', 'हिन्दी', 'English'].map((v) => (
          <Pressable
            key={v}
            onPress={() => select(v)}
            style={[
              s.row,
              {
                minHeight: 64,
                paddingHorizontal: 18,
                justifyContent: 'space-between',
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: v === language ? blue : '#E3DED4',
                backgroundColor: v === language ? '#EAF1FF' : 'white',
              },
            ]}
          >
            <Body style={{ fontSize: 20, fontWeight: '600' }}>{v}</Body>
            <Ionicons
              name={v === language ? 'checkmark-circle' : 'ellipse-outline'}
              size={28}
              color={v === language ? blue : '#C9C2B5'}
            />
          </Pressable>
        ))}
        <Caption>You can change this later in Profile.</Caption>
        <View style={s.lower}>
          <Button label="Continue" onPress={() => select(language)} />
          <Caption style={s.link}>Privacy and terms</Caption>
        </View>
      </View>
    </Screen>
  );
}
export function Name() {
  return (
    <Screen style={s.stack}>
      <BackButton />
      <Caption style={{ color: '#0B7A5A' }}>✓ Number verified</Caption>
      <H1>What should we call you?</H1>
      <Body>Optional. It helps the hub and rider greet you.</Body>
      <Text style={s.label}>Your name</Text>
      <TextInput style={s.input} defaultValue="Meena Shah" />
      <Caption>You can change it later in Profile.</Caption>
      <View style={s.lower}>
        <Button label="Continue" onPress={() => {}} />
        <Caption style={s.link}>Skip</Caption>
      </View>
    </Screen>
  );
}
export function Area() {
  const [search, setSearch] = useState(preview('S1x-09'));
  const [text, setText] = useState('Navrangpura');
  return (
    <Screen style={s.stack}>
      {search ? (
        <>
          <View style={s.row}>
            <BackButton />
            <TextInput style={[s.input, { flex: 1 }]} value={text} onChangeText={setText} />
          </View>
          <Button
            label="Use my current location"
            variant="secondary"
            onPress={() => setSearch(false)}
          />
          <Caption>Results</Caption>
          <Card style={s.stack}>
            {['Ahmedabad', 'Bus Stop', '– Shivalik Complex'].map((v, i) => (
              <View key={v} style={[s.row, { minHeight: 54 }]}>
                <Ionicons name="location-outline" size={22} />
                <View>
                  <Text style={s.label}>
                    {text} {v}
                  </Text>
                  <Caption>
                    {
                      [
                        'Area · 3 drop points nearby',
                        'CG Road side · drop point here',
                        'Near Swastik Char Rasta',
                      ][i]
                    }
                  </Caption>
                </View>
              </View>
            ))}
          </Card>
          <Caption>Popular areas</Caption>
          <Choices
            values={['CG Road', 'Satellite', 'Bodakdev', 'Maninagar', 'Vastrapur']}
            active={text}
            select={setText}
          />
          <View style={s.lower}>
            <Card>
              <Caption>We deliver inside Ahmedabad only for now.</Caption>
            </Card>
          </View>
        </>
      ) : (
        <>
          <View style={{ alignItems: 'center', gap: 24, marginTop: 140 }}>
            <View style={{ padding: 22, borderRadius: 60, backgroundColor: '#EAF1FF' }}>
              <Ionicons name="location" size={68} color={blue} />
            </View>
            <H2>Find drop points near you</H2>
            <Body style={{ textAlign: 'center' }}>
              We use your location only to show the nearest drop point. We don’t track you.
            </Body>
          </View>
          <View style={s.lower}>
            <Button label="Allow location" onPress={() => {}} />
            <Button
              label="Search my area instead"
              variant="secondary"
              onPress={() => setSearch(true)}
            />
          </View>
        </>
      )}
    </Screen>
  );
}
export function Address() {
  const [saved, setSaved] = useState(preview('S6x-01--saved'));
  const [wrong, setWrong] = useState(preview('S6x-01--wrong-pin'));
  const [label, select] = useState('Home');
  const line = 'B-402, Shivalik Heights, near Iskcon temple, Satellite, Ahmedabad 380015';
  return (
    <Screen style={s.stack}>
      <Title>{saved ? 'Your addresses' : 'Add address'}</Title>
      {saved ? (
        <Card style={s.stack}>
          {['Home', 'Work', 'Other'].map((v, i) => (
            <View key={v} style={[s.row, { paddingVertical: 14 }]}>
              <Ionicons name="location-outline" size={24} color={blue} />
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={s.label}>{v}</Text>
                <Caption>
                  {
                    [
                      line,
                      '3rd floor, Titanium City Centre, Prahlad Nagar',
                      'Mom’s place, opp. Vastrapur Lake, Vastrapur',
                    ][i]
                  }
                </Caption>
                <Caption style={{ color: i === 2 ? '#8A5300' : '#0B7A5A' }}>
                  {
                    [
                      'Drop point: Iskcon Cross Road Locker · 210 m',
                      'Drop point: Prahlad Nagar Garden · 350 m',
                      'No drop point within 1 km · door delivery by bike',
                    ][i]
                  }
                </Caption>
              </View>
            </View>
          ))}
        </Card>
      ) : (
        <>
          <Choices active={label} values={['Home', 'Work', 'Other']} select={select} />
          <Caption>Address</Caption>
          <TextInput multiline style={[s.input, { minHeight: 74 }]} defaultValue={line} />
          <View
            style={{
              height: 250,
              backgroundColor: '#F3EFE7',
              borderRadius: 20,
              overflow: 'hidden',
            }}
          >
            <Svg width="100%" height={250}>
              <Path
                d="M0 90H360M0 135H360M0 190H360M90 0V250M160 0V250M250 0V250"
                stroke="white"
                strokeWidth={10}
              />
              <Path d="M178 138L187 112Q195 89 178 89Q160 89 169 112Z" fill={blue} />
              <Circle cx={178} cy={103} r={5} fill="white" />
              {wrong && (
                <>
                  <Path d="M178 138L250 54" stroke="#AD6800" strokeDasharray="5 4" />
                  <Circle cx={250} cy={54} r={14} fill="#FF9F1C" />
                </>
              )}
            </Svg>
          </View>
          {wrong ? (
            <Card style={s.stack}>
              <Body>Your pin is 430 m from the address you typed. Move the pin?</Body>
              <Button label="Use suggested place" onPress={() => setWrong(false)} />
            </Card>
          ) : (
            <>
              <Caption style={{ color: '#0B7A5A' }}>✓ Pin matches your address</Caption>
              <Card>
                <Caption>Nearest drop point</Caption>
                <Text style={s.label}>Iskcon Cross Road Locker · 210 m walk</Text>
              </Card>
            </>
          )}
        </>
      )}
      <View style={s.lower}>
        <Button
          disabled={!saved && wrong}
          label={saved ? '+ Add address' : 'Save as ' + label}
          onPress={() => setSaved(!saved)}
        />
      </View>
    </Screen>
  );
}
export function Privacy() {
  return (
    <Screen style={s.stack}>
      <Title>Privacy and your data</Title>
      <Body>What SkyDrop stores, why, and for how long. In plain words.</Body>
      <Card style={s.stack}>
        {[
          ['Phone number', 'To sign in with a code. Staff only ever see the last 4 digits.'],
          ['Addresses and pins', 'To deliver to the right place. Up to 10, delete any time.'],
          ['Orders', 'To deliver, refund and improve delivery times. Kept 2 years.'],
          [
            'Prescription photos',
            'Only a licensed pharmacist sees them. Deleted 30 days after delivery.',
          ],
          ['Payments', 'Handled by Stripe. We never see or store your card number.'],
        ].map(([title, desc]) => (
          <View key={title} style={{ gap: 4 }}>
            <Text style={s.label}>{title}</Text>
            <Caption>{desc}</Caption>
          </View>
        ))}
      </Card>
      <Button variant="secondary" label="Download my data" onPress={() => {}} />
      <Button variant="secondary" label="Delete my account" onPress={() => {}} />
    </Screen>
  );
}
export function Demo() {
  return (
    <Screen style={s.stack}>
      <Body
        style={{ backgroundColor: '#7C6CF2', color: 'white', padding: 10, textAlign: 'center' }}
      >
        ● Demo mode · simulated data · speed ×5
      </Body>
      <Caption>Home · Satellite</Caption>
      <H1>Good evening, Meena</H1>
      <TextInput style={s.input} placeholder="Search medicines, essentials" />
      <Card>
        <Caption>Delivery right now</Caption>
        <H2>Drone · arrives in 4–6 min</H2>
      </Card>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {['Medicines', 'Upload prescription', 'Daily essentials', 'Baby care'].map((v) => (
          <Card key={v} style={{ width: '48%', minHeight: 84 }}>
            <Text style={s.label}>{v}</Text>
          </Card>
        ))}
      </View>
      <Caption>
        Demo customers: Meena (Home - Satellite) · Arjun (Work - Prahlad Nagar) · Riya (new user)
      </Caption>
    </Screen>
  );
}
