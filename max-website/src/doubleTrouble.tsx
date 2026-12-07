import { useEffect, useRef } from "react";
import "@runno/runtime";
import './CPPConsole.css';
import CodeDisplay from "./components/codeDisplay.tsx";
import TabbedWidget from "./components/tabSet.tsx";

export function CppConsole({ src = `${import.meta.env.BASE_URL}doubleTrouble.wasm` }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = document.createElement("runno-wasi");
        el.setAttribute("src", src);
        el.setAttribute("controls", "");
        ref.current!.appendChild(el);
        return () => el.remove();
    }, [src]);

    return <div ref={ref} />;
}

export function DoubleTrouble(){
    return (
            <div className="ecdh-app">
                <div className="ecdh-shell">
                    <h1 className="ecdh-title">Double Trouble</h1>
                    <div className="runno-container">
                        <CppConsole />
                    </div>

                    <br/>
                    <TabbedWidget tabs={[
                        { label: 'Description', content:
                                <div>
                                    <p>
                                        This is Double Trouble, the first project I completed for CS:2223 Algorithms as
                                        a freshman. It's a basic combinatorial game with an interesting solving
                                        algorithm that uses digital XOR to determine how many of which color to take.
                                        This was one of my first C++ projects, so my comments are a bit pedantic.
                                    </p>
                                </div>},
                        { label: 'Code', content:
                                <div>
                                    <p>
                                        game initialization : game.cpp
                                    </p>
                                    <CodeDisplay code={
                                        '#include <iostream>\n' +
                                        '#include "board.hpp"\n' +
                                        '\n' +
                                        'using namespace std;\n' +
                                        '\n' +
                                        '\n' +
                                        '//ARGS: \n' +
                                        'int main(int argc, char const *argv[])\n' +
                                        '{\n' +
                                        '    cout << "**************************************\\n\\n            DOUBLE TROUBLE\\n\\n**************************************\\n\\nBased on the original combinatorial game Nim, originally solved by Charles Bouton.\\n" << endl;\n' +
                                        '\n' +
                                        '    int response; //number of rounds response\n' +
                                        '\n' +
                                        '    bool success = false;\n' +
                                        '    while (!success)\n' +
                                        '    {\n' +
                                        '        cout << "How many rounds would you like to play?" << endl;\n' +
                                        '        cin >> response;\n' +
                                        '    \n' +
                                        '        if (response % 2 == 0 || response < 1)\n' +
                                        '        {\n' +
                                        '            cout << "Enter a positive, odd number of rounds!" << endl;\n' +
                                        '        }else{\n' +
                                        '            success = true;\n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    int response2;\n' +
                                        '    cout << "\\033[37mWho should Player 1 be?\\n[0] Human\\n[1] Random CPU\\n[2] Smart CPU" << endl;\n' +
                                        '    cin >> response2;\n' +
                                        '\n' +
                                        '    bool success2 = false; //player 1 response\n' +
                                        '    while (!success2)\n' +
                                        '    {\n' +
                                        '        if (response2 < 3 && response2 > -1)\n' +
                                        '        {\n' +
                                        '            success2 = true;\n' +
                                        '        }else{\n' +
                                        '            cout << "Please enter a valid input! [0, 1, 2]" << endl;\n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    int response3; //player 2 response\n' +
                                        '    cout << "\\033[37mWho should Player 2 be?\\n[0] Human\\n[1] Random CPU\\n[2] Smart CPU" << endl;\n' +
                                        '    cin >> response3;\n' +
                                        '\n' +
                                        '    bool success3 = false;\n' +
                                        '    while (!success3)\n' +
                                        '    {\n' +
                                        '        if (response3 < 3 && response3 > -1)\n' +
                                        '        {\n' +
                                        '            success3 = true;\n' +
                                        '        }else{\n' +
                                        '            cout << "Please enter a valid input! [0, 1, 2]" << endl;\n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    bool flip = true;\n' +
                                        '    \n' +
                                        '    int player1wins = 0;\n' +
                                        '    int player2wins = 0;\n' +
                                        '\n' +
                                        '    for (int i = 0; i < response; i++)\n' +
                                        '    {\n' +
                                        '        board gameboard;\n' +
                                        '        int result = gameboard.play(response2, response3, flip);\n' +
                                        '        \n' +
                                        '        result == 1 ? player1wins++ : player2wins++;\n' +
                                        '        flip = !flip;\n' +
                                        '\n' +
                                        '        cout << "-------------------------\\n Current score is " << player1wins << " to " << player2wins << "!" << endl;\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    string response4;\n' +
                                        '    cout << "Player " << ((player1wins > player2wins) ? 1 : 2) << " wins the set, " << max(player1wins, player2wins) << " win(s) to " << min(player1wins, player2wins) << "!\\nThanks for Playing!\\n\\nEnter any text to close this window." << endl;\n' +
                                        '    cin >> response4;\n' +
                                        '    return 0;\n' +
                                        '}\n'

                                    } language='ts'/>
                                    <p>
                                        The meat of the matter: board.hpp
                                    </p>
                                    <CodeDisplay code={'#include <iostream> //needed for console IO handling\n' +
                                        '#include <string>   //needed for string storage and printing\n' +
                                        '#include <cstdlib>  //needed for random number generation\n' +
                                        '#include <ctime>    //needed for random number generation\n' +
                                        '#include <vector>   //needed for random color selection\n' +
                                        '\n' +
                                        'using namespace std;\n' +
                                        '\n' +
                                        '\n' +
                                        'class board\n' +
                                        '{\n' +
                                        'private:\n' +
                                        '    //true if player 1 turn, false if player 2 turn\n' +
                                        '    bool playerGO = true;\n' +
                                        '\n' +
                                        '    //the current turn number\n' +
                                        '    int turn = 0;\n' +
                                        '\n' +
                                        '    //game board data\n' +
                                        '    int numGreen = 3;\n' +
                                        '    int numYellow = 7;\n' +
                                        '    int numOrange = 5;\n' +
                                        '\n' +
                                        '    int gameOver = 0; //0 if ongoing game, 1 if player 1 wins, 2 if player 2 wins\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void display()\n' +
                                        '\n' +
                                        '    makes a basic text gui of the current board state\n' +
                                        '    */\n' +
                                        '    void display(){\n' +
                                        '        int numGreenPrinted = 0;\n' +
                                        '        int numYellowPrinted = 0;\n' +
                                        '        int numOrangePrinted = 0;\n' +
                                        '\n' +
                                        '        cout << "\\033[37m-----------" << endl;\n' +
                                        '\n' +
                                        '        //top line\n' +
                                        '        cout << "     ";\n' +
                                        '        if (numGreen > 2)\n' +
                                        '        {\n' +
                                        '            cout << "\\033[32mX";\n' +
                                        '            numGreenPrinted++;\n' +
                                        '        }\n' +
                                        '        cout << "     " << endl;\n' +
                                        '\n' +
                                        '        //2nd line\n' +
                                        '        cout << "    ";\n' +
                                        '        while (numGreenPrinted < numGreen)\n' +
                                        '        {\n' +
                                        '            cout << "\\033[32mX ";\n' +
                                        '            numGreenPrinted++;\n' +
                                        '        }\n' +
                                        '        cout << "    " << endl;\n' +
                                        '\n' +
                                        '        //3rd line\n' +
                                        '        cout << "   ";\n' +
                                        '        while (numYellowPrinted < numYellow - 4)\n' +
                                        '        {\n' +
                                        '            cout << "\\033[33mX ";\n' +
                                        '            numYellowPrinted++;\n' +
                                        '        }\n' +
                                        '        cout << "   " << endl;\n' +
                                        '\n' +
                                        '        //4th line\n' +
                                        '        cout << "  ";\n' +
                                        '        while (numYellowPrinted < numYellow)\n' +
                                        '        {\n' +
                                        '            cout << "\\033[33mX ";\n' +
                                        '            numYellowPrinted++;\n' +
                                        '        }\n' +
                                        '        cout << "  " << endl;\n' +
                                        '\n' +
                                        '        //5th line\n' +
                                        '        cout << " ";\n' +
                                        '        while (numOrangePrinted < numOrange)\n' +
                                        '        {\n' +
                                        '            cout << "\\033[31mX ";\n' +
                                        '            numOrangePrinted++;\n' +
                                        '        }\n' +
                                        '        cout << " " << endl;\n' +
                                        '\n' +
                                        '        cout << "\\033[37m-----------" << endl;\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void playerTurn()\n' +
                                        '\n' +
                                        '    a turn algorithm that prompts the user for a move to play\n' +
                                        '    */\n' +
                                        '    void playerTurn(){\n' +
                                        '        int* numberOfSelectedColor; \n' +
                                        '\n' +
                                        '        cout << "Player " << (playerGO ? "one" : "two") << "\'s turn!" << endl;\n' +
                                        '        display();\n' +
                                        '\n' +
                                        '        bool success = false;\n' +
                                        '        while (!success)    //continue asking until a valid answer is given\n' +
                                        '        {\n' +
                                        '            cout << "Which color would you like to take from? [(G)reen, (Y)ellow, (O)range]" << endl;\n' +
                                        '        \n' +
                                        '            string selection;\n' +
                                        '            cin >> selection;\n' +
                                        '            \n' +
                                        '            bool valid;\n' +
                                        '            \n' +
                                        '            if (selection == "G")\n' +
                                        '            {\n' +
                                        '                numberOfSelectedColor = &numGreen;\n' +
                                        '                valid = true;\n' +
                                        '            }\n' +
                                        '            if (selection == "Y")\n' +
                                        '            {\n' +
                                        '                numberOfSelectedColor = &numYellow;\n' +
                                        '                valid = true;\n' +
                                        '            }\n' +
                                        '            if (selection == "O")\n' +
                                        '            {\n' +
                                        '                numberOfSelectedColor = &numOrange;\n' +
                                        '                valid = true;\n' +
                                        '            }\n' +
                                        '            \n' +
                                        '            if (valid)\n' +
                                        '            {\n' +
                                        '                cout << "How many pieces would you like to take?" << endl;\n' +
                                        '                int num;\n' +
                                        '                cin >> num;\n' +
                                        '    \n' +
                                        '                if (num <= *numberOfSelectedColor && num > 0)\n' +
                                        '                {\n' +
                                        '                    *numberOfSelectedColor -= num;\n' +
                                        '                    success = true;\n' +
                                        '                }else{\n' +
                                        '                    cout << "Wrong!" << endl;   //sends back to color selection if invalid number selected\n' +
                                        '                }\n' +
                                        '            } else{\n' +
                                        '                cout << "Please enter G Y or O!" << endl;\n' +
                                        '            } \n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void smarterCpuTurn()\n' +
                                        '\n' +
                                        '    a turn algorithm that plays optimally\n' +
                                        '    uses Bouton\'s Nim-sum algorithm to always win if going first or after a misplay\n' +
                                        '\n' +
                                        '    The nim-sum algorithm works as follows:\n' +
                                        '        - the binary digital XOR is the technical name for the nim-sum operation. \n' +
                                        '            - one property of this operation is as follows:\n' +
                                        '                - a ^ b = x, if x != 0, a > (a ^ x), so (a - (a ^ x)) ^ b = 0 \n' +
                                        '            - another property is that if a nim-sum equals zero, any change to either operator will make it non-zero\n' +
                                        '        - Our goal is to ensure that the nim-sum of all three piles is zero after each of our turns\n' +
                                        '            - this is because the final winning position of Nim is when we have forced the opponent into the situation where there are two piles left, each with equal size\n' +
                                        '                - this is a guaranteed win because no matter what move the opponent makes, we can make the same move on the other pile, gradually decreasing both until we take the last piece\n' +
                                        '                - because this position has a nim-sum of 0, it can only be reached from a position that does not have a nim-sum of 0\n' +
                                        '                    - therefore, if the opponent always has a position with nim-sum 0, they cannot win    \n' +
                                        '    */\n' +
                                        '    void smarterCpuTurn(){\n' +
                                        '        int nimS = numGreen ^ numYellow ^ numOrange;    //^ is the digital XOR operator. It performs XOR on each binary digit of two ints, producing another int\n' +
                                        '\n' +
                                        '        if (nimS == 0) //plays random moves if not in a position to win\n' +
                                        '        {\n' +
                                        '            cpuTurn(); \n' +
                                        '        }else{\n' +
                                        '            display();\n' +
                                        '\n' +
                                        '            string color;\n' +
                                        '            int numberToRemove;\n' +
                                        '\n' +
                                        '            if (numGreen > (numGreen ^ nimS)) //I spent about 1.5 hours debugging this just to realize I need parentheses around numGreen ^ nimS ...\n' +
                                        '            {\n' +
                                        '                color = "green";\n' +
                                        '                numberToRemove = numGreen - (numGreen ^ nimS);\n' +
                                        '                numGreen -= numberToRemove;\n' +
                                        '            }else if (numYellow > (numYellow ^ nimS))\n' +
                                        '            {\n' +
                                        '                color = "yellow";\n' +
                                        '                numberToRemove = numYellow - (numYellow ^ nimS);\n' +
                                        '                numYellow -= numberToRemove;\n' +
                                        '            }else if (numOrange > (numOrange ^ nimS))\n' +
                                        '            {\n' +
                                        '                color = "orange";\n' +
                                        '                numberToRemove = numOrange - (numOrange ^ nimS);\n' +
                                        '                numOrange -= numberToRemove;\n' +
                                        '            }else{\n' +
                                        '                cout << "what" << endl;\n' +
                                        '            }\n' +
                                        '            \n' +
                                        '            cout << "CPU takes " << numberToRemove << " " << color << "!" << endl;\n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void cpuTurn()\n' +
                                        '\n' +
                                        '    a turn algorithm for a completely random move\n' +
                                        '    */\n' +
                                        '    void cpuTurn(){\n' +
                                        '        display();\n' +
                                        '        vector<string> validColors;\n' +
                                        '        if (numGreen != 0)\n' +
                                        '        {\n' +
                                        '            validColors.push_back("green");\n' +
                                        '        }\n' +
                                        '        if (numYellow != 0)\n' +
                                        '        {\n' +
                                        '            validColors.push_back("yellow");\n' +
                                        '        }\n' +
                                        '        if (numOrange != 0)\n' +
                                        '        {\n' +
                                        '            validColors.push_back("orange");\n' +
                                        '        }\n' +
                                        '        string color = validColors[rand() % validColors.size()];    //take a random valid color\n' +
                                        '\n' +
                                        '        int number;\n' +
                                        '        if (color == "green")\n' +
                                        '        {\n' +
                                        '            number = rand() % (numGreen) + 1;\n' +
                                        '            numGreen -= number;\n' +
                                        '        }\n' +
                                        '        if (color == "yellow")\n' +
                                        '        {\n' +
                                        '            number = rand() % (numYellow) + 1;\n' +
                                        '            numYellow -= number;\n' +
                                        '        }\n' +
                                        '        if (color == "orange")\n' +
                                        '        {\n' +
                                        '            number = rand() % (numOrange) + 1;\n' +
                                        '            numOrange -= number;\n' +
                                        '        }\n' +
                                        '\n' +
                                        '        cout << "CPU takes " << number << " " << color << "!" << endl;\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void checkWin()\n' +
                                        '\n' +
                                        '    checks if a player has won the game and updates game data accordingly\n' +
                                        '    */\n' +
                                        '    void checkWin(){\n' +
                                        '        if (numGreen == 0 && numYellow == 0 && numOrange == 0)\n' +
                                        '        {\n' +
                                        '            if (playerGO)\n' +
                                        '            {\n' +
                                        '                gameOver = 1;\n' +
                                        '            }\n' +
                                        '            else\n' +
                                        '            {\n' +
                                        '                gameOver = 2;\n' +
                                        '            }\n' +
                                        '        }\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    void update(void (board::*P1Algo)(), void (board::*P2Algo)())\n' +
                                        '\n' +
                                        '    continues the game to the next turn\n' +
                                        '\n' +
                                        '    P1Algo: a pointer to a turn algorithm method that makes a valid move. used for player 1\'s turns\n' +
                                        '    P2Algo: a pointer to a turn algorithm method that makes a valid move. used for player 2\'s turns\n' +
                                        '\n' +
                                        '    side note: method pointers are weird when you\'re in the class definition\n' +
                                        '    */\n' +
                                        '    void update(void (board::*P1Algo)(), void (board::*P2Algo)()){\n' +
                                        '        turn++;\n' +
                                        '        cout << "---------------------\\n" << "Turn " << turn << "\\n---------------------" << endl;\n' +
                                        '\n' +
                                        '        if (playerGO)\n' +
                                        '        {\n' +
                                        '            (this->*P1Algo)();  //call P1\'s algorithm on this board object\n' +
                                        '        }\n' +
                                        '        else\n' +
                                        '        {\n' +
                                        '            (this->*P2Algo)();  //call P2\'s algorithm on this board object\n' +
                                        '        }\n' +
                                        '\n' +
                                        '        checkWin();\n' +
                                        '        playerGO = !playerGO;   //switches the turn (there are probably more readable ways to do this)\n' +
                                        '    }\n' +
                                        '\n' +
                                        'public:\n' +
                                        '    //constructor\n' +
                                        '    board(){\n' +
                                        '        srand(time(0)); //update the random function to be different each time program is run\n' +
                                        '    }\n' +
                                        '\n' +
                                        '    /*\n' +
                                        '    int play(int rsp1, int rsp2, bool p1Start)\n' +
                                        '\n' +
                                        '    Plays the game\n' +
                                        '\n' +
                                        '    rsp1: The user\'s selection for who P1 will be\n' +
                                        '    rsp2: the user\'s selection for who P2 will be\n' +
                                        '    p1Start: P1 goes first if true, P2 if false\n' +
                                        '\n' +
                                        '    returns: the winning player\n' +
                                        '    */\n' +
                                        '    int play(int rsp1, int rsp2, bool p1Start){\n' +
                                        '        playerGO = p1Start;\n' +
                                        '\n' +
                                        '        //pointers to the algorithms that P1 and P2 will use\n' +
                                        '        void (board::*P1Algo)();\n' +
                                        '        void (board::*P2Algo)();\n' +
                                        '\n' +
                                        '        switch (rsp1)\n' +
                                        '            {\n' +
                                        '            case 0:\n' +
                                        '                P1Algo = &board::playerTurn;\n' +
                                        '                break;\n' +
                                        '            case 1:\n' +
                                        '                P1Algo = &board::cpuTurn;\n' +
                                        '                break;\n' +
                                        '            case 2:\n' +
                                        '                P1Algo = &board::smarterCpuTurn;\n' +
                                        '                break;\n' +
                                        '            \n' +
                                        '            default:\n' +
                                        '                cout << ":(" << endl;\n' +
                                        '                break;\n' +
                                        '            }\n' +
                                        '\n' +
                                        '\n' +
                                        '        switch (rsp2)\n' +
                                        '            {\n' +
                                        '            case 0:\n' +
                                        '                P2Algo = &board::playerTurn;\n' +
                                        '                break;\n' +
                                        '            case 1:\n' +
                                        '                P2Algo = &board::cpuTurn;\n' +
                                        '                break;\n' +
                                        '            case 2:\n' +
                                        '                P2Algo = &board::smarterCpuTurn;\n' +
                                        '                break;\n' +
                                        '            \n' +
                                        '            default:\n' +
                                        '                cout << ":(" << endl;\n' +
                                        '                break;\n' +
                                        '            }\n' +
                                        '\n' +
                                        '        //main game loop\n' +
                                        '        while (gameOver == 0)\n' +
                                        '        {\n' +
                                        '            update(P1Algo, P2Algo);\n' +
                                        '        }\n' +
                                        '        \n' +
                                        '        cout << "-------------------------\\n" << "Player " << gameOver << " Wins! \\nThey won in " << turn << " turns!" << endl;\n' +
                                        '\n' +
                                        '        return gameOver;\n' +
                                        '    }\n' +
                                        '};\n' +
                                        '\n' +
                                        '\n'} language='ts'/>



                                </div>}
                    ]}/>
                </div>
            </div>)
}
export default DoubleTrouble