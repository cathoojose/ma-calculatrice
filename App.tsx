import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  FlatList,
} from 'react-native';

// Composant bouton
const CalcButton = ({ label, onPress, style }: { label: string, onPress: (label: string) => void, style?: any }) => (
  <Pressable style={[styles.button, style]} onPress={() => onPress(label)}>
    <Text style={styles.buttonText}>{label}</Text>
  </Pressable>
);

export default function App() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const buttonHeight = isLandscape ? 50 : 60;
  const containerPaddingTop = isLandscape ? 15 : 50;
  const gap = isLandscape ? 5 : 9;
  const buttonWidth = (width - 32 - (3 * gap)) / 4;

  // États calculatrice
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [shouldResetDisplay, setShouldResetDisplay] = useState<boolean>(false);

  const handlePress = (label: string) => {
    if (!isNaN(Number(label))) {
      if (displayValue === '0' || shouldResetDisplay) {
        setDisplayValue(label);
        setShouldResetDisplay(false);
      } else {
        setDisplayValue(displayValue + label);
      }
      return;
    }

    switch (label) {
      case '.':
        if (shouldResetDisplay) {
          setDisplayValue('0.');
          setShouldResetDisplay(false);
        } else if (!displayValue.includes('.')) {
          setDisplayValue(displayValue + '.');
        }
        break;

      case '+':
      case '-':
      case '×':
      case '/':
        if (prevValue !== null && operation !== null && !shouldResetDisplay) {
          calculateResult();
        }
        setPrevValue(displayValue);
        setOperation(label);
        setShouldResetDisplay(true);
        break;

      case '=':
        if (prevValue !== null && operation !== null) {
          calculateResult();
        }
        break;

      case 'AC':
        setDisplayValue('0');
        setPrevValue(null);
        setOperation(null);
        setShouldResetDisplay(false);
        break;

      case '⌫':
        if (displayValue.length > 1) {
          setDisplayValue(displayValue.slice(0, -1));
        } else {
          setDisplayValue('0');
        }
        break;

      default:
        break;
    }
  };

  const calculateResult = () => {
    if (prevValue === null || operation === null) return;

    const prev = parseFloat(prevValue);
    const current = parseFloat(displayValue);
    let result: number;

    switch (operation) {
      case '+': result = prev + current; break;
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '/': result = prev / current; break;
      default: return;
    }

    setDisplayValue(String(result));
    setPrevValue(null);
    setOperation(null);
    setShouldResetDisplay(true);
  };

  const buttonsData = [
    'AC', '/', '×', '⌫',
    '7', '8', '9', '-',
    '4', '5', '6', '+',
    '1', '2', '3', '.',
    '0', '='
  ];

  return (
    <View style={[styles.container, { paddingTop: containerPaddingTop }]}>
      <View style={[styles.display, { minHeight: isLandscape ? 40 : 80 }]}>
        <Text style={styles.displayText}>{displayValue}</Text>
      </View>

      {/* Buttons */}
      <FlatList
        data={buttonsData}
        keyExtractor={(item, index) => index.toString()}
        numColumns={4}
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: gap }}
        renderItem={({ item }) => (
          <CalcButton
            label={item}
            onPress={handlePress}
            style={[
              getButtonStyle(item),
              { 
                width: item === '0' || item === '=' ? (buttonWidth * 2 + gap) : buttonWidth,
                height: buttonHeight 
              }
            ]}
          />
        )}
      />
    </View>
  );
}

// Fonction pour appliquer les couleurs selon le bouton
const getButtonStyle = (label: string) => {
  if (!isNaN(Number(label)) || label === '0') return styles.numberButton;
  if (['+', '-', '×', '/', '.'].includes(label)) return styles.operationButton;
  if (label === 'AC') return styles.clearButton;
  if (label === '⌫') return styles.backspaceButton;
  if (label === '=') return styles.equalsButton;
  return styles.numberButton;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    padding: 16,
  },
  display: {
    backgroundColor: '#12121b',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  displayText: {
    color: 'white',
    fontSize: 48,
    fontWeight: 'bold',
  },
  button: {
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  numberButton: {
    backgroundColor: '#3636ca',
  },
  operationButton: {
    backgroundColor: '#ff5555',
  },
  clearButton: {
    backgroundColor: '#ffaa00',
  },
  backspaceButton: {
    backgroundColor: '#ff5555',
  },
  equalsButton: {
    backgroundColor: '#00cc77',
  },
});
